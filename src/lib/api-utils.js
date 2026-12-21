// src/lib/api-utils.js

/**
 * Standardized Success Response Wrapper
 * @param {Object} data - The payload to send back
 * @param {number} status - HTTP Status Code (default 200)
 */
export function apiSuccess(data = {}, status = 200) {
  return new Response(JSON.stringify(data), {
    status,
    headers: { 'Content-Type': 'application/json' },
  });
}

/**
 * Standardized Error Response Wrapper
 * @param {string|Error} error - The error message or Error object
 * @param {number} status - HTTP Status Code (default 500)
 */
export function apiError(error, status = 500) {
  const message = error instanceof Error ? error.message : error;
  
  return new Response(JSON.stringify({ error: message }), {
    status,
    headers: { 'Content-Type': 'application/json' },
  });
}