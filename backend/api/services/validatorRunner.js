// Dynamically load validators from validators folder
const fs = require('fs');
const path = require('path');
const validators = {};
const dir = path.join(__dirname, 'validators');
fs.readdirSync(dir).forEach(f=>{ if(f.endsWith('.js')){ validators[f.replace('.js','')] = require('./validators/'+f); }});
async function runValidator(key, context){
  const v = validators[key];
  if(!v) throw new Error('Validator not found: '+key);
  return await v.validate(context);
}
module.exports = { runValidator, validators };
