// netlify/functions/anthropic-proxy.js
// Required Netlify env var: GEMINI_API_KEY
//
// Two-step flow:
//   1) SEARCH call — googleSearch tool enabled, asks Gemini to find ONE specific
//      real article and report back its title + a short factual brief + which
//      grounding citation (by title) actually corresponds to that article.
//      This call's only job is finding a real link; it does not write the post.
//   2) WRITE call — no search tool, responseMimeType: application/json for
//      guaranteed valid JSON, full token budget so the post body is never
//      truncated. Takes the brief from step 1 and turns it into the final post.

const GEMINI_MODEL = 'gemini-2.5-flash';
const ENDPOINT = `https://generativelanguage.googleapis.com/v1beta/models/${GEMINI_MODEL}:generateContent`;

function extractText(data) {
    let text = data.candidates?.[0]?.content?.parts
        ?.filter(p => p.text)
        ?.map(p => p.text)
        ?.join('') || '';
    return text.replace(/^```(?:json)?\s*/i, '').replace(/\s*```\s*$/i, '').trim();
}

function extractCitations(data) {
    const groundingMeta = data.candidates?.[0]?.groundingMetadata || {};
    const groundingChunks = groundingMeta.groundingChunks || [];
    let citations = groundingChunks
        .map(c => c.web ? { uri: c.web.uri, title: c.web.title } : null)
        .filter(Boolean);

    // Fallback: some responses only return "search suggestion chips" in
    // searchEntryPoint.renderedContent (no groundingChunks array).
    if (citations.length === 0 && groundingMeta.searchEntryPoint?.renderedContent) {
        const html = groundingMeta.searchEntryPoint.renderedContent;
        const chipRegex = /<a class="chip" href="([^"]+)">([^<]*)<\/a>/g;
        let match;
        while ((match = chipRegex.exec(html)) !== null) {
            citations.push({ uri: match[1], title: match[2].replace(/&quot;/g, '"').trim() });
        }
    }
    return citations;
}

function parseJsonLoose(raw) {
    const start = raw.indexOf('{');
    const end = raw.lastIndexOf('}');
    if (start === -1 || end === -1) throw new Error('No JSON in response');
    let jsonStr = raw.slice(start, end + 1);
    jsonStr = jsonStr.replace(/(?<=[":,\[\{]\s*"[^"]*?)\n(?=[^"]*?")/g, '\\n');
    try {
        return JSON.parse(jsonStr);
    } catch (parseErr) {
        const lastComma = jsonStr.lastIndexOf('",');
        if (lastComma > 0) {
            try { return JSON.parse(jsonStr.slice(0, lastComma + 1) + '"_truncated":true}'); }
            catch (e2) { throw new Error('JSON parse failed: ' + parseErr.message); }
        }
        throw new Error('JSON parse failed: ' + parseErr.message);
    }
}

async function callGemini(apiKey, { systemText, userText, useSearch, jsonMode }) {
    const body = {
        systemInstruction: { parts: [{ text: systemText }] },
        contents: [{ role: 'user', parts: [{ text: userText }] }],
        generationConfig: {
            maxOutputTokens: 3500,
            temperature: 0.7,
        },
    };
    if (useSearch) {
        body.tools = [{ googleSearch: {} }];
        // responseMimeType cannot be combined with googleSearch
    } else if (jsonMode) {
        body.generationConfig.responseMimeType = 'application/json';
    }

    const response = await fetch(`${ENDPOINT}?key=${apiKey}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
    });
    const data = await response.json();
    if (!response.ok) {
        const err = new Error(data.error?.message || 'Gemini error');
        err.statusCode = response.status;
        throw err;
    }
    return data;
}

exports.handler = async function (event) {
    const CORS = {
        'Access-Control-Allow-Origin': '*',
        'Access-Control-Allow-Methods': 'POST, OPTIONS',
        'Access-Control-Allow-Headers': 'Content-Type',
        'Content-Type': 'application/json',
    };

    if (event.httpMethod === 'OPTIONS') return { statusCode: 204, headers: CORS, body: '' };
    if (event.httpMethod !== 'POST') return { statusCode: 405, headers: CORS, body: JSON.stringify({ error: 'Method not allowed' }) };

    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) return { statusCode: 500, headers: CORS, body: JSON.stringify({ error: 'GEMINI_API_KEY not configured' }) };

    try {
        const { sourceName, usedUrls, systemPrompt, writePromptTemplate } = JSON.parse(event.body);
        if (!sourceName || !writePromptTemplate) {
            return { statusCode: 400, headers: CORS, body: JSON.stringify({ error: 'sourceName and writePromptTemplate are required' }) };
        }

        // ── STEP 1: SEARCH — find one real, specific, recent article ───────
        const searchPrompt = `Search for the single most impactful, recent medical research article from ${sourceName}.

Rules:
- Must be genuinely new research (not older than 2 weeks)
- Must be from ${sourceName} specifically, or report directly on a study published by ${sourceName}
- Avoid these already-covered topics/URLs: ${(usedUrls || []).slice(-20).join(', ') || 'none yet'}

After searching, respond with ONLY this JSON (no markdown fences, no preamble):
{
  "found": true,
  "articleTitle": "the real headline of the article you found",
  "briefSummary": "3-4 sentences summarizing the key findings, methodology, and significance, written plainly",
  "citationTitle": "the domain or title shown for this article in your search results (e.g. 'nejm.org' or the exact chip label)"
}
If you cannot find a genuinely new, real article, respond with {"found": false}.`;

        const searchData = await callGemini(apiKey, {
            systemText: 'You are a precise research assistant. Only report on real articles you actually find via search. Never invent URLs or findings. Respond with raw JSON only, no markdown, no code fences.',
            userText: searchPrompt,
            useSearch: true,
        });

        const searchText = extractText(searchData);
        let searchResult;
        try { searchResult = parseJsonLoose(searchText); }
        catch (e) { searchResult = { found: false }; }

        const citations = extractCitations(searchData);

        if (!searchResult.found || !searchResult.briefSummary) {
            return { statusCode: 200, headers: CORS, body: JSON.stringify({ skipped: true, reason: 'No article found for ' + sourceName }) };
        }

        // Pick the citation matching what the search step says it used, falling
        // back to the first available citation.
        const citationHint = (searchResult.citationTitle || '').toLowerCase();
        const bestCitation = citations.find(c => citationHint && c.title && c.title.toLowerCase().includes(citationHint))
            || citations.find(c => citationHint && c.title && citationHint.includes(c.title.toLowerCase()))
            || citations[0]
            || null;

        // ── STEP 2: WRITE — turn the verified brief into the final post ────
        // No search tool here, so we can safely use responseMimeType: application/json
        // and the model spends its entire token budget on writing prose, not searching.
        const writePrompt = writePromptTemplate
            .replace('{{ARTICLE_TITLE}}', searchResult.articleTitle || '')
            .replace('{{BRIEF_SUMMARY}}', searchResult.briefSummary || '')
            .replace('{{SOURCE_NAME}}', sourceName);

        const writeData = await callGemini(apiKey, {
            systemText: (systemPrompt || '') + '\nRespond with raw JSON only matching the schema given. No markdown, no code fences.',
            userText: writePrompt,
            useSearch: false,
            jsonMode: true,
        });

        const writeText = extractText(writeData);
        const finishReason = writeData.candidates?.[0]?.finishReason;

        return {
            statusCode: 200,
            headers: CORS,
            body: JSON.stringify({
                text: writeText,
                finishReason,
                sourceUrl: bestCitation ? bestCitation.uri : null,
                sourceUrlVerified: !!bestCitation,
                articleTitle: searchResult.articleTitle,
            }),
        };

    } catch (err) {
        return { statusCode: err.statusCode || 500, headers: CORS, body: JSON.stringify({ error: err.message }) };
    }
};
