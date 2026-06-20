const express = require('express');
const axios = require('axios');
const config = require('./config');
const courses = require('./courses');
const app = express();
app.use(require('body-parser').json());

const sessions = {};
function getS(from) { if(!sessions[from]) sessions[from]={step:'menu',data:{}}; return sessions[from]; }

async function sendWA(to, text, btns, list) {
  const url = config.whatsapp.baseUrl+'/'+config.whatsapp.apiVersion+'/'+config.whatsapp.phoneNumberId+'/messages';
  let p = { messaging_product:'whatsapp', recipient_type:'individual', to, type:'text', text:{body:text} };
  if(btns) p = { messaging_product:'whatsapp', recipient_type:'individual', to, type:'interactive', interactive:{type:'button', body:{text}, action:{buttons:btns.map((b,i)=>({type:'reply',reply:{id:b.id||'b'+i,title:b.title.substring(0,20)}}))}} };
  try { await axios.post(url, p, {headers:{'Authorization':'Bearer '+config.whatsapp.token,'Content-Type':'application/json'}}); } catch(e) { console.log(e.message); }
}

app.get('/webhook', (req, res) => {
  if(req.query['hub.mode']==='subscribe' && req.query['hub.verify_token']===config.whatsapp.verifyToken) { res.status(200).send(req.query['hub.challenge']); }
  else res.sendStatus(403);
});

app.post('/webhook', async (req, res) => {
  try {
    const msg = req.body?.entry?.[0]?.changes?.[0]?.value?.messages?.[0];
    if(!msg) return res.sendStatus(200);
    const from = msg.from, text = (msg.text?.body||'').trim();
    if(!text) return res.sendStatus(200);
    const s = getS(from), m = text.toLowerCase().trim();
    
    if(['menu','hi','hello','hey','namaste','help','0'].includes(m)) { s.step='menu'; await sendWA(from, '*NITE Computer Education*\n\n1 Courses\n2 Enroll\n3 Fees\n4 Scholarship\n5 Contact\n6 About\n7 Certificate\n\nType a number!', [{id:'sc',title:'Courses'},{id:'se',title:'Enroll'},{id:'sct',title:'Contact'}]); }
    else if(m==='sc'||m==='1'||m.includes('course')) { await sendWA(from, '*Courses*\n\n'+courses.map((c,i)=>(i+1)+'. '+c.icon+' '+c.name+': '+c.fee+' ('+c.duration+')').join('\n')+'\n\nType a course name for details!'); }
    else if(m==='se'||m==='2'||m.includes('enroll')||m.includes('admission')||m.includes('register')) { s.step='enroll_name'; s.data={}; await sendWA(from, 'Your full name?'); }
    else if(s.step==='enroll_name') { s.data.name=text; s.step='enroll_phone'; await sendWA(from, 'Mobile number (10 digits)?'); }
    else if(s.step==='enroll_phone') { const n=m.replace(/[^0-9]/g,''); if(n.length>=10){s.data.phone=n.slice(-10);s.step='enroll_email';await sendWA(from,'Email?');}else await sendWA(from,'10-digit number:'); }
    else if(s.step==='enroll_email') { s.data.email=text; s.step='enroll_addr'; await sendWA(from,'Address?'); }
    else if(s.step==='enroll_addr') { s.data.address=text; s.step='enroll_confirm'; await sendWA(from,'*Confirm*\nName: '+s.data.name+'\nPhone: '+s.data.phone+'\nEmail: '+s.data.email+'\nAddress: '+s.data.address+'\n\nCorrect? Yes/No', [{id:'yes',title:'Yes'},{id:'no',title:'No'}]); }
    else if(s.step==='enroll_confirm') {
      if(m==='yes'||m==='y') { console.log(JSON.stringify(s.data)); s.step='menu'; await sendWA(from,'✅ Enrolled! We will contact you within 24hrs.\n\n📞 '+config.institute.phone, [{id:'menu',title:'Menu'}]); }
      else { s.step='menu'; s.data={}; await sendWA(from,'Ok, start over!', [{id:'sc',title:'Courses'},{id:'se',title:'Enroll'}]); }
    }
    else if(m==='3'||m.includes('fee')||m.includes('cost')) { await sendWA(from, '*Fees*\n\n'+courses.map(c=>c.icon+' '+c.name+': '+c.fee+' ('+c.duration+')').join('\n')+'\n\nScholarship test 30 June!'); }
    else if(m==='4'||m.includes('scholarship')) { await sendWA(from, '*Scholarship Test*\nDate: 30 June 2026\nVenue: NITE Kanpur\n\n🥇 50% waiver\n🥈 30% waiver\n🥉 20% waiver'); }
    else if(m==='5'||m.includes('contact')||m.includes('address')) { await sendWA(from, '*Contact*\n📍 '+config.institute.address+'\n📞 +91 '+config.institute.phone+'\n📧 '+config.institute.email); }
    else if(m==='6'||m.includes('about')) { await sendWA(from, '*About NITE*\nEst. 2016\nDirector: Mr. Nitesh Kumar\nStudents: 500+\nSuccess: 98%'); }
    else if(m==='7'||m.includes('certificate')||m.includes('verify')) { await sendWA(from, '*Certificate*\nVisit website > Certificate Verification\nEnter cert number\nSee details instantly!'); }
    else if(m.includes('thank')) { await sendWA(from, 'Welcome!'); }
    else if(m.includes('bye')) { await sendWA(from, 'Bye!'); }
    else { await sendWA(from, 'Type: menu, courses, enroll, fees, scholarship, contact, about, certificate'); }
    
    res.sendStatus(200);
  } catch(e) { console.log(e.message); res.sendStatus(200); }
});

app.listen(config.port, () => console.log('Bot running on port '+config.port));