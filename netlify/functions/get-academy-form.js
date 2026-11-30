// netlify/functions/get-academy-form.js
// Returns the Academy Google Form URL server-side.
// Required Netlify env var: ACADEMY_FORM_URL

exports.handler = async function(event) {
    const CORS = {
        'Access-Control-Allow-Origin': '*',
        'Access-Control-Allow-Methods': 'GET, OPTIONS',
        'Content-Type': 'application/json',
    };

    if (event.httpMethod === 'OPTIONS') return { statusCode: 204, headers: CORS, body: '' };

    const formUrl = process.env.ACADEMY_FORM_URL;
    if (!formUrl) return { statusCode: 500, headers: CORS, body: JSON.stringify({ error: 'Form not configured' }) };

    const params = new URLSearchParams(event.queryStringParameters || {});
    if (params.get('paid') !== 'true') {
        return { statusCode: 403, headers: CORS, body: JSON.stringify({ error: 'Access denied' }) };
    }

    return { statusCode: 200, headers: CORS, body: JSON.stringify({ url: formUrl }) };
};
