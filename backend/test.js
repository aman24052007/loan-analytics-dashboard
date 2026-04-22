const fs = require('fs');
const FormData = require('form-data');
const http = require('http');

const form = new FormData();
form.append('file', fs.createReadStream('c:/Users/munab/OneDrive/Documents/Custom Office Templates/OneDrive/Desktop/Projects/BFSI_PROJECT/loan-dashboard/dataset/loan_data.csv'));

const request = http.request({
  method: 'POST',
  host: 'localhost',
  port: 5000,
  path: '/api/upload',
  headers: form.getHeaders(),
});

form.pipe(request);

request.on('response', function(res) {
  let body = '';
  res.on('data', chunk => body += chunk.toString());
  res.on('end', () => console.log('Response:', body));
});
