const assert=require('node:assert/strict'),D=require('./data.js');
let s=D.normalize();assert.deepEqual(s,{version:1,active:null,chapters:{}});
assert(!D.available('not-known',[]));assert(D.available('monday',[]));
s=D.move(s,'monday','open');assert.equal(s.active,'monday');assert.equal(s.chapters.monday.scene,'intro');
s=D.move(s,'monday','choose','structure');assert.equal(s.chapters.monday.scene,'intro');
s=D.move(s,'monday','next');assert.equal(s.chapters.monday.scene,'decision');
s=D.move(s,'monday','choose','<script>');assert.equal(s.chapters.monday.scene,'decision');
s=D.move(s,'monday','choose','structure');assert.equal(s.chapters.monday.scene,'ending');assert.equal(s.chapters.monday.choice,'structure');
s=D.normalize(JSON.parse(JSON.stringify(s)));assert.equal(s.chapters.monday.scene,'ending');
s=D.move(s,'monday','back');s=D.move(s,'monday','choose','context');assert.equal(s.chapters.monday.choice,'context');
s=D.move(s,'monday','finish');assert.equal(s.active,null);assert(s.chapters.monday.read);
s=D.move(s,'monday','replay');assert(s.chapters.monday.read);assert.equal(s.chapters.monday.scene,'intro');assert.equal(s.chapters.monday.choice,null);
s=D.move(s,'monday','skip');assert.equal(s.active,null);assert(s.chapters.monday.skipped);
const x=D.normalize({version:1,active:'monday',chapters:{monday:{scene:'ending',choice:'invalid',read:'true',skipped:false},evil:{scene:'ending'}}});
assert.equal(x.chapters.monday.scene,'intro');assert.equal(x.chapters.monday.read,false);assert(!x.chapters.evil);
console.log('PASS stable state, 2 branches, replay/skip, invalid and old state');
assert.equal(D.chapters.length,6);
for(const c of D.chapters.slice(1)){
 assert(!D.available(c.id,[]));assert(D.available(c.id,[c.gate]));
 assert.equal(D.move(D.normalize(),c.id,'open',null,[]).active,null);
 let s=D.move(D.normalize(),c.id,'open',null,[c.gate]);
 s=D.move(s,c.id,'next',null,[c.gate]);
 for(const x of c.choices){let branch=D.move(s,c.id,'choose',x.id,[c.gate]);assert.equal(branch.chapters[c.id].choice,x.id);branch=D.move(branch,c.id,'finish',null,[c.gate]);assert(branch.chapters[c.id].read);}
}
console.log('PASS six chapters, all twelve outcomes, learning gates, no story gate');
