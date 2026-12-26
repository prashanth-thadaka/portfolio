// Package a single Pages advanced-mode entry. Do not read operator environment files.
import fs from 'node:fs'
import {gzipSync} from 'node:zlib'
import {DatabaseSync} from 'node:sqlite'
import assert from 'node:assert/strict'

const source=fs.readFileSync('dist/server/index.js','utf8')
assert.ok(source.startsWith('const fixtureBuild=false\nconst productionBuild=false\n'))
assert.equal(source.match(/^export default \{/gm)?.length,1)
const wrapper=fs.readFileSync('sandbox/pages.mjs','utf8').replace(/^import .*$/gm,'')
const code=source.replace(/^export default \{/m,'const review = {')+'\n'+wrapper
const size=gzipSync(code,{level:9}).length
assert.ok(size<3*1024*1024,'Check sandbox bundle size before upload')
const folder='build/sandbox-pages'
fs.mkdirSync(folder,{recursive:true})
assert.ok(fs.readdirSync(folder).every(name=>name==='_worker.js'),'Use a clean sandbox-pages output folder')
const schema=folder=>fs.readdirSync(folder).filter(name=>name.endsWith('.sql')).sort()
  .map(name=>fs.readFileSync(folder+'/'+name,'utf8').replace(/^--> statement-breakpoint.*$/gm,'')).join('\n')
const fresh=schema('handoff/demo/fresh-drizzle')
const describe=sql=>{
  const db=new DatabaseSync(':memory:')
  try{
    db.exec('PRAGMA foreign_keys=ON;')
    db.exec(sql)
    return db.prepare('SELECT type,name,sql FROM sqlite_master ORDER BY type,name').all()
  }finally{db.close()}
}
assert.deepEqual(describe(fresh),describe(schema('drizzle')),'Fresh sandbox schema differs from application migrations')
const sql=fresh+"\nCREATE TABLE vh_sandbox_identity (id INTEGER PRIMARY KEY, origin TEXT NOT NULL);\n"+
  "INSERT INTO vh_sandbox_identity VALUES (1,'https://sandbox.veehoster.com');\n"
fs.writeFileSync('build/sandbox-db.sql',sql)
fs.writeFileSync(folder+'/_worker.js',code)
console.log('Local sandbox built. Compressed script bytes',size)
