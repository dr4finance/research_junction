// netlify/functions/get-form.js
// Returns the Google Form URL server-side so it's never in page source.
// The form URL is stored as a Netlify environment variable: COMMUNITY_FORM_URL

exports.handler = async function(event) {
    const CORS = {
        'Access-Control-Allow-Origin': '*',
        'Access-Control-Allow-Methods': 'GET, OPTIONS',
        'Content-Type': 'application/json',
    };

    if (event.httpMethod === 'OPTIONS') return { statusCode: 204, headers: CORS, body: '' };

    const formUrl = process.env.COMMUNITY_FORM_URL;
    if (!formUrl) {
        return { statusCode: 500, headers: CORS, body: JSON.stringify({ error: 'Form not configured' }) };
    }

    // Only return if request comes with a valid payment param
    const params = new URLSearchParams(event.queryStringParameters || {});
    const paid = params.get('paid');

    if (paid !== 'true') {
        return { statusCode: 403, headers: CORS, body: JSON.stringify({ error: 'Access denied' }) };
    }

    return { statusCode: 200, headers: CORS, body: JSON.stringify({ url: formUrl }) };
};
