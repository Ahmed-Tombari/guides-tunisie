// Stand-in for the transactional email service: records every message the API tries to send.
const http = require("http"), fs = require("fs");
const SENT = process.env.SENT_FILE, FAIL = process.env.FAIL_FLAG;
http.createServer((q, r) => {
  let b = ""; q.on("data", (c) => (b += c));
  q.on("end", () => {
    fs.appendFileSync(SENT, JSON.stringify({ auth: q.headers.authorization, body: JSON.parse(b) }) + "\n");
    if (fs.existsSync(FAIL)) { r.statusCode = 500; return r.end("boom"); } // create the FAIL file to simulate an outage
    r.end('{"id":"1"}');
  });
}).listen(4010);
