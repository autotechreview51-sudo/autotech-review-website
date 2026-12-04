const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const source=fs.readFileSync('dist/assets/publication.js','utf8');
function setup(mode='ok',detected=true){
 const node=()=>({events:{},dataset:{},hidden:false,addEventListener(k,fn){this.events[k]=fn},getAttribute(){return null},focus(){},scrollIntoView(){}});
 const brief=node();brief.reportValidity=()=>true;brief.getAttribute=key=>key==='data-netlify'&&!detected?'true':null;
 const values={'form-name':'partnership-enquiry',name:'QA',email:'qa@example.com',company:'A & B',campaign:'YouTube integration',details:'Test only','bot-field':''};
 const send=node(),status=node(),prepare=node(),draft=node(),text=node(),open=node();
 const nodes={'#partner-form':brief,'#send-brief':send,'#submission-status':status,'#prepare-email':prepare,'.draft-result':draft,'#prepared-brief':text,'#open-brief':open};
 const calls=[];let release;
 const context={document:{querySelector:s=>nodes[s]||null,querySelectorAll:()=>[]},window:{matchMedia:()=>({matches:true})},URLSearchParams,AbortSignal,FormData:class{get(k){return values[k]}*[Symbol.iterator](){yield*Object.entries(values)}},fetch:async(url,options)=>{calls.push({url,options});if(mode==='pending')await new Promise(r=>release=r);if(mode==='network')throw Error('offline');return {ok:mode!=='http'};}};
 vm.runInNewContext(source,context);
 return {brief,send,status,prepare,draft,text,calls,values,submit:()=>brief.events.submit({preventDefault(){}}),release:()=>release()};
}
(async()=>{
 let t=setup('pending');const first=t.submit();await t.submit();assert.equal(t.calls.length,1);assert.equal(t.send.disabled,true);t.release();await first;assert.match(t.status.textContent,/has been submitted/);assert.equal(t.send.disabled,true);assert.match(t.calls[0].options.body,/company=A\+%26\+B/);
 for(const mode of ['network','http']){t=setup(mode);await t.submit();assert.match(t.status.textContent,/could not confirm/);assert.equal(t.send.disabled,false);assert.equal(t.values.company,'A & B');t.prepare.events.click();assert.match(t.text.value,/A & B/);}
 t=setup();t.values['bot-field']='spam';await t.submit();assert.equal(t.calls.length,0);
 t=setup('ok',false);assert.equal(t.send.hidden,true);assert.match(t.status.textContent,/email/);
 console.log('Enquiry checks passed: encoded payload, duplicate prevention, confirmed success, network/server errors, retained input, email fallback and unregistered-form guard.');
})().catch(e=>{console.error(e);process.exitCode=1});
