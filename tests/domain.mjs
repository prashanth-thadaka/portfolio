import {strict as assert} from 'node:assert'
import {parseDomain} from '../src/scripts/domain-name.mjs'
const examples=[
 ['West Park','.in','west-park.in'],['www.Example.COM','','example.com'],
 ['new.co.in','','new.co.in'],['Example.org.in','.net','example.org.in'],
 ['https://www.example.co.in/news?p=1','.com','example.co.in'],
 ['www.example.net/','','example.net'],['Studio  49','.design','studio-49.design'],
 ['A'.repeat(63),'.shop','a'.repeat(63)+'.shop'],['a.in','','a.in'],
 ['studio。org','','studio.org'],['example.io','','example.io'],['x-y.in','','x-y.in']
]
const bad=['.com','name.','demo..com','bad..domain','old..co.in','abc...org.in','first.last.test','www.example..org',
 '-start.in','end-.com','site name','example.c','a'.repeat(64)+'.net','example.123','https://user:secret@example.in','a@b.com','demo%name','x/../../test','user.in/path','a'.repeat(3)+'.'+'z'.repeat(64),'a_b.in','*.site.com','<a>','']
for(const [value,suffix,name] of examples)assert.equal(parseDomain(value,suffix).name,name,value)
for(const value of bad)assert.equal(parseDomain(value).valid,false,value)
console.log((examples.length+bad.length)+' domain cases passed')
