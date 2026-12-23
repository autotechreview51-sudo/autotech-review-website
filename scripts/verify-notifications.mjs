import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import {spawnSync} from 'node:child_process';
const root=fs.mkdtempSync(path.join(os.tmpdir(),'search-test-'));
const origin='https://www.autotechreview.ca';
const key='a'.repeat(32);
const pages=[{url:origin+'/video/',digest:'new'}];
const save=(file,value)=>fs.writeFileSync(path.join(root,file),JSON.stringify(value));
try {
  for(const dir of ['scripts','dist/data','data']) fs.mkdirSync(path.join(root,dir),{recursive:true});
  fs.copyFileSync(new URL('./notify-search.mjs',import.meta.url),path.join(root,'scripts/notify-search.mjs'));
  save('data/search-discovery.json',{indexNowKey:key});
  save('data/publication.json',{origin,private:false});
  save('prior.json',{pages:[]});
  save('dist/data/search-manifest.json',{origin,version:'new',private:false,pages,changed:[]});
  fs.writeFileSync(path.join(root,'mock.mjs'),`
    import fs from 'node:fs';
    const test=process.env.CASE;
    global.fetch=async(url,opts)=>{
      if(opts.method==='POST'){
        fs.writeFileSync('sent',opts.body);
        return new Response('',{status:test==='reject'?429:202});
      }
      if(url.endsWith('.txt'))return new Response(test==='key'?'wrong':'a'.repeat(32));
      return Response.json({origin:'https://www.autotechreview.ca',private:test==='private',version:test==='stale'?'0123456789abcdef01234567':test==='invalid'?'broken':'new'});
    };
  `);
  function check(test,status,post,accepted){
    for(const f of ['sent','search-accepted']) fs.rmSync(path.join(root,f),{force:true});
    const r=spawnSync(process.execPath,['--import','./mock.mjs','scripts/notify-search.mjs','--since','prior.json'],{cwd:root,env:{RUNNER_TEMP:root,CASE:test}});
    assert.equal(r.status,status,test+r.stderr);
    assert.equal(fs.existsSync(path.join(root,'sent')),post,test);
    assert.equal(fs.existsSync(path.join(root,'search-accepted')),accepted,test);
    if(post)assert.deepEqual(JSON.parse(fs.readFileSync(path.join(root,'sent'))).urlList,[pages[0].url]);
  }
  check('stale',0,false,false);
  for(const test of ['invalid','private','key'])check(test,1,false,false);
  check('reject',1,true,false);
  check('recovered',0,true,true);
  save('prior.json',{pages});
  check('duplicate',0,false,false);
  save('prior.json',{pages:[{url:'https://example.org/',digest:'old'}]});
  check('foreign',1,false,false);
  console.log('8 notification cases passed');
} finally {fs.rmSync(root,{recursive:true,force:true});}
