(() => {
 const status=(form,msg,error=false)=>{const el=form.querySelector('.form-status');if(!el)return;el.textContent=msg;el.className='form-status show'+(error?' error':'');};
 document.querySelectorAll('[data-public-form]').forEach(form=>form.addEventListener('submit',async e=>{
  e.preventDefault();if(!form.reportValidity())return;
  const data=Object.fromEntries(new FormData(form).entries());data.type=form.dataset.publicForm;
  try{const res=await fetch('api/submit.php',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(data)});const out=await res.json();if(!res.ok)throw new Error(out.message||'Submission failed.');status(form,out.message||'Thank you. Your submission is awaiting review.');form.reset();}
  catch(err){status(form,'The secure submission service is not configured on this preview. Please contact us on WhatsApp to share your feedback or question.',true);}
 }));
})();
