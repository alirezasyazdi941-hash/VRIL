function oe(){try{return localStorage.getItem("vril.geminiApiKey")?.trim()??""}catch{return""}}function ve(e){try{if(e.trim())localStorage.setItem("vril.geminiApiKey",e.trim());else localStorage.removeItem("vril.geminiApiKey");return!0}catch{return!1}}var K=[{modelId:"gemini-direct-browser",modelName:"Gemini (Direct from Browser, personal API key)",provider:"gemini-direct",modelVersion:"gemini-4-hydrogen",endpointUrl:"https://generativelanguage.googleapis.com/v1beta",inputConfig:"multimodal (image/png, image/jpeg, image/webp + text)",outputConfig:"text/plain",imageResolution:"native (up to 1280px)",promptTemplate:"{{prompt}}",temperature:0,maxTokens:1024,executionStatus:"unavailable",statusReason:"No API key saved yet. Add a Gemini API key in the Model Adapters tab."},{modelId:"ollama-llava-local",modelName:"Local Ollama VLM (LLaVA / Qwen-VL)",provider:"ollama-local",modelVersion:"llava:latest",endpointUrl:"http://localhost:11434/api/chat",inputConfig:"multimodal local REST",outputConfig:"JSON / text",imageResolution:"672x672",promptTemplate:"{{prompt}}",temperature:0,maxTokens:1024,executionStatus:"unavailable",statusReason:"Local Ollama daemon not probed yet."},{modelId:"openai-compatible-custom",modelName:"OpenAI-Compatible Endpoint (vLLM / LM Studio)",provider:"openai-compatible",modelVersion:"custom-vlm",endpointUrl:"http://localhost:1234/v1/chat/completions",inputConfig:"chat.completions + image_url",outputConfig:"JSON / text",imageResolution:"auto",promptTemplate:"{{prompt}}",temperature:0,maxTokens:1024,executionStatus:"unavailable",statusReason:"External endpoint not probed yet."},{modelId:"manual-observation-log",modelName:"Manual / Imported Model Response Log",provider:"manual-log",modelVersion:"external-observed",endpointUrl:"local://manual-entry",inputConfig:"researcher-recorded model output",outputConfig:"text/plain",imageResolution:"dataset-native",promptTemplate:"{{prompt}}",temperature:0,maxTokens:0,executionStatus:"manual-only",statusReason:"Offline observation mode: accepts real researcher-supplied model responses without fabricating AI outputs."}];function ie(e){let i=e.match(/^data:([^;]+);base64,(.*)$/s);if(i)return{mimeType:i[1],base64:i[2]};return{mimeType:"image/png",base64:e}}async function le(e){let i=new Date().toISOString();if(e.provider==="manual-log")return{...e,executionStatus:"manual-only",statusReason:"Offline observation mode active: evaluates researcher-entered or imported responses honestly.",lastCheckedAt:i};if(e.provider==="gemini-direct"){let t=oe();if(!t)return{...e,executionStatus:"unavailable",statusReason:"No API key saved yet. Add a Gemini API key below (stored only in this browser).",lastCheckedAt:i};try{let a=new AbortController,n=setTimeout(()=>a.abort(),8000),s=await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(e.modelVersion)}`,{headers:{"x-goog-api-key":t},signal:a.signal});if(clearTimeout(n),s.ok)return{...e,executionStatus:"connected",statusReason:`Connected directly to Google Gemini API (model ${e.modelVersion}).`,lastCheckedAt:i};let o=s.status===404?`Model "${e.modelVersion}" was not found for this key. Edit the model tag.`:s.status===400||s.status===403?"The API key was rejected by Google (invalid, restricted or disabled).":`Gemini API returned HTTP ${s.status}.`;return{...e,executionStatus:"unavailable",statusReason:o,lastCheckedAt:i}}catch{return{...e,executionStatus:"unavailable",statusReason:"Cannot reach generativelanguage.googleapis.com (offline or blocked network).",lastCheckedAt:i}}}if(e.provider==="gemini-server-proxy")try{let t=new AbortController,a=setTimeout(()=>t.abort(),3000),n=await fetch("/api/vlm/status",{signal:t.signal});if(clearTimeout(a),!n.ok)return{...e,executionStatus:"unavailable",statusReason:`Server status endpoint returned HTTP ${n.status}.`,lastCheckedAt:i};let s=await n.json(),o=s.status==="available";return{...e,modelVersion:s.model||e.modelVersion,executionStatus:o?"connected":"unavailable",statusReason:s.reason||(o?"Server Gemini proxy connected.":"GEMINI_API_KEY not configured."),lastCheckedAt:i}}catch{return{...e,executionStatus:"unavailable",statusReason:"Server proxy unreachable (static/offline deployment). Use a local VLM endpoint or Manual Observation Log.",lastCheckedAt:i}}if(e.provider==="ollama-local")try{let t=e.endpointUrl.replace(/\/api\/chat\/?$/,""),a=new AbortController,n=setTimeout(()=>a.abort(),2500),s=await fetch(`${t}/api/tags`,{signal:a.signal});if(clearTimeout(n),!s.ok)return{...e,executionStatus:"unavailable",statusReason:`Ollama probe returned HTTP ${s.status}.`,lastCheckedAt:i};return{...e,executionStatus:"connected",statusReason:`Connected to Ollama at ${t}.`,lastCheckedAt:i}}catch{return{...e,executionStatus:"unavailable",statusReason:`Cannot reach ${e.endpointUrl}. Ensure Ollama is running with CORS allowed.`,lastCheckedAt:i}}try{let t=e.endpointUrl.replace(/\/chat\/completions\/?$/,"/models"),a=new AbortController,n=setTimeout(()=>a.abort(),2500),s=await fetch(t,{signal:a.signal});return clearTimeout(n),{...e,executionStatus:s.ok?"connected":"unavailable",statusReason:s.ok?`Connected to OpenAI-compatible endpoint (${t}).`:`Endpoint returned HTTP ${s.status}.`,lastCheckedAt:i}}catch{return{...e,executionStatus:"unavailable",statusReason:`Endpoint ${e.endpointUrl} unreachable or blocked by CORS.`,lastCheckedAt:i}}}async function Y(e,i){let t=performance.now();if(e.provider==="manual-log"){let n=(i.manualResponseText??"").trim();if(!n)return{ok:!1,modelId:e.modelId,text:"",latencyMs:0,error:"Manual Observation Log requires an observed model response to be entered. No response was fabricated."};return{ok:!0,modelId:e.modelId,text:n,latencyMs:1}}if(e.executionStatus!=="connected")return{ok:!1,modelId:e.modelId,text:"",latencyMs:0,error:`Model "${e.modelName}" is not connected (${e.statusReason}). Connect an adapter or switch to Manual Observation Log.`};let a=e.promptTemplate.replace("{{prompt}}",i.prompt);if(e.provider==="gemini-direct")try{let n=oe();if(!n)throw Error("No Gemini API key saved in this browser.");let s=[];for(let c of[i.imageDataUrl,i.secondaryImageDataUrl]){if(!c)continue;let g=ie(c);s.push({inlineData:{mimeType:g.mimeType,data:g.base64}})}s.push({text:a});let o=await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(e.modelVersion)}:generateContent`,{method:"POST",headers:{"Content-Type":"application/json","x-goog-api-key":n},body:JSON.stringify({...i.systemInstruction?.trim()?{systemInstruction:{parts:[{text:i.systemInstruction.trim()}]}}:{},contents:[{role:"user",parts:s}],generationConfig:{temperature:e.temperature,...e.maxTokens>0?{maxOutputTokens:e.maxTokens}:{},...typeof i.seed==="number"&&Number.isFinite(i.seed)?{seed:Math.floor(i.seed)}:{}}})}),r=await o.json(),d=Math.round(performance.now()-t);if(!o.ok)return{ok:!1,modelId:e.modelId,text:"",latencyMs:d,error:r.error?.message||`HTTP ${o.status}`};let u=(r.candidates?.[0]?.content?.parts??[]).map((c)=>c.text??"").join("");return{ok:!0,modelId:e.modelId,text:u,latencyMs:d,usage:r.usageMetadata}}catch(n){return{ok:!1,modelId:e.modelId,text:"",latencyMs:Math.round(performance.now()-t),error:n instanceof Error?n.message:String(n)}}if(e.provider==="gemini-server-proxy")try{let n=i.imageDataUrl?ie(i.imageDataUrl):void 0,s=i.secondaryImageDataUrl?ie(i.secondaryImageDataUrl):void 0,o=await fetch("/api/vlm/evaluate",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({prompt:a,systemInstruction:i.systemInstruction,imageBase64:n?.base64,imageMimeType:n?.mimeType,secondaryImageBase64:s?.base64,secondaryImageMimeType:s?.mimeType,model:e.modelVersion,seed:i.seed})}),r=await o.json();if(!o.ok)return{ok:!1,modelId:e.modelId,text:"",latencyMs:Math.round(performance.now()-t),error:r.message||`HTTP ${o.status}`};return{ok:!0,modelId:e.modelId,text:r.text??"",latencyMs:r.latencyMs??Math.round(performance.now()-t),usage:r.usageMetadata}}catch(n){return{ok:!1,modelId:e.modelId,text:"",latencyMs:Math.round(performance.now()-t),error:n instanceof Error?n.message:String(n)}}if(e.provider==="ollama-local")try{let n=[];if(i.imageDataUrl)n.push(ie(i.imageDataUrl).base64);if(i.secondaryImageDataUrl)n.push(ie(i.secondaryImageDataUrl).base64);let s=await fetch(e.endpointUrl,{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({model:e.modelVersion,stream:!1,options:{temperature:e.temperature,num_predict:e.maxTokens,seed:i.seed},messages:[...i.systemInstruction?[{role:"system",content:i.systemInstruction}]:[],{role:"user",content:a,...n.length>0?{images:n}:{}}]})}),o=await s.json();if(!s.ok)return{ok:!1,modelId:e.modelId,text:"",latencyMs:Math.round(performance.now()-t),error:o.error||`HTTP ${s.status}`};return{ok:!0,modelId:e.modelId,text:o.message?.content??"",latencyMs:Math.round(performance.now()-t)}}catch(n){return{ok:!1,modelId:e.modelId,text:"",latencyMs:Math.round(performance.now()-t),error:n instanceof Error?n.message:String(n)}}try{let n=[{type:"text",text:a}];if(i.imageDataUrl)n.push({type:"image_url",image_url:{url:i.imageDataUrl}});if(i.secondaryImageDataUrl)n.push({type:"image_url",image_url:{url:i.secondaryImageDataUrl}});let s=await fetch(e.endpointUrl,{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({model:e.modelVersion,temperature:e.temperature,max_tokens:e.maxTokens,messages:[...i.systemInstruction?[{role:"system",content:i.systemInstruction}]:[],{role:"user",content:n}]})}),o=await s.json();if(!s.ok)return{ok:!1,modelId:e.modelId,text:"",latencyMs:Math.round(performance.now()-t),error:o.error?.message||`HTTP ${s.status}`};return{ok:!0,modelId:e.modelId,text:o.choices?.[0]?.message?.content??"",latencyMs:Math.round(performance.now()-t)}}catch(n){return{ok:!1,modelId:e.modelId,text:"",latencyMs:Math.round(performance.now()-t),error:n instanceof Error?n.message:String(n)}}}function ne(e){let i=Math.floor(Number.isFinite(e)?e:42)>>>0||1;return()=>{i=i+1831565813>>>0;let t=Math.imul(i^i>>>15,1|i);return t=t+Math.imul(t^t>>>7,61|t)^t,((t^t>>>14)>>>0)/4294967296}}function z(e){let i=typeof crypto<"u"&&typeof crypto.randomUUID==="function"?crypto.randomUUID().slice(0,8):Math.random().toString(36).slice(2,10),t=Date.now().toString(36);return`${e}-${t}-${i}`}function w(e,i=0){return Number.isFinite(e)?e:i}function L(e){if(!Number.isFinite(e))return 0;return Math.max(0,Math.min(1,e))}var Me=[{id:"accuracy",nameEn:"Answer Accuracy",nameFa:"دقت پاسخ (Accuracy)",formulaLatex:"Accuracy = N_correct / N_total",variablesEn:"N_correct: exact/semantic matches to ground truth; N_total: total evaluated items.",variablesFa:"N_correct: تعداد پاسخ‌های منطبق با حقیقت مبنا؛ N_total: کل نمونه‌های ارزیابی‌شده.",range:"[0, 1]",directionEn:"Higher is better (→ 1.0)",directionFa:"مقدار بالاتر مطلوب‌تر است (→ ۱.۰)",interpretationEn:"Measures answer correctness only; high accuracy does not prove visual grounding or faithfulness.",interpretationFa:"تنها صحت پاسخ نهایی را می‌سنجد؛ دقت بالا به تنهایی نشان‌دهنده اتکای واقعی به شواهد بصری یا وفاداری استدلال نیست.",limitationsEn:"Sensitive to dataset priors and surface linguistic shortcuts.",limitationsFa:"نسبت به پیش‌فرض‌های زبانی و میان‌بُرهای آماری مجموعه داده حساس است."},{id:"visual_sensitivity",nameEn:"Visual Sensitivity (S_v)",nameFa:"حساسیت بصری (S_v)",formulaLatex:"S_v = (1 / N) * Σ I[f(I_i, Q_i) ≠ f(I’_i, Q_i)]",variablesEn:"I_i: original image; I’_i: intervened image; Q_i: prompt; f: model output; I[·]: indicator function.",variablesFa:"I_i: تصویر اصلی؛ I’_i: تصویر مداخله‌شده؛ Q_i: پرسش؛ f: خروجی مدل؛ I[·]: تابع نشانگر.",range:"[0, 1]",directionEn:"Context-dependent: high for relevant interventions, near 0 for irrelevant interventions.",directionFa:"وابسته به نوع مداخله: بالا برای مداخلات مرتبط، نزدیک به صفر برای مداخلات نامرتبط.",interpretationEn:"Quantifies behavioral response change under controlled visual intervention.",interpretationFa:"میزان تغییر رفتار مدل در برابر مداخله کنترل‌شده تصویری را اندازه‌گیری می‌کند.",limitationsEn:"A prediction flip alone does not guarantee correct reasoning; must be paired with irrelevant-intervention controls.",limitationsFa:"تغییر پاسخ به تنهایی نشانه استدلال درست نیست و باید در کنار مداخلات نامرتبط تحلیل شود."},{id:"hallucination_rate",nameEn:"Hallucination Rate (H_r)",nameFa:"نرخ توهم بصری (H_r)",formulaLatex:"H_r = N_false_claims / N_all_visual_claims",variablesEn:"N_false_claims: visual claims unsupported by or contradicting ground truth; N_all_visual_claims: total extracted visual claims.",variablesFa:"N_false_claims: تعداد ادعاهای بصری فاقد پشتیبانی یا متناقض با حقیقت مبنا؛ N_all_visual_claims: کل ادعاهای بصری استخراج‌شده.",range:"[0, 1]",directionEn:"Lower is better (→ 0.0)",directionFa:"مقدار کمتر مطلوب‌تر است (→ ۰.۰)",interpretationEn:"Proportion of atomic visual assertions in model responses that lack physical evidence in the annotated scene.",interpretationFa:"نسبت ادعاهای بصری اتمیک در پاسخ مدل که هیچ پشتوانه واقعی در صحنه برچسب‌گذاری‌شده ندارند.",limitationsEn:"Depends on completeness of scene annotations and claim extraction granularity.",limitationsFa:"به جامعیت برچسب‌های حقیقت مبنا و دقت استخراج ادعاها وابسته است."},{id:"brier_score",nameEn:"Brier Score (BS)",nameFa:"امتیاز برایر (Brier Score)",formulaLatex:"BS = (1 / N) * Σ (p_i - y_i)^2",variablesEn:"p_i ∈ [0,1]: model stated/calibrated confidence; y_i ∈ {0,1}: binary correctness outcome.",variablesFa:"p_i ∈ [0,1]: اطمینان اعلام‌شده مدل؛ y_i ∈ {0,1}: برچسب صحت باینری پاسخ.",range:"[0, 1]",directionEn:"Lower is better (→ 0.0)",directionFa:"مقدار کمتر مطلوب‌تر است (→ ۰.۰)",interpretationEn:"Proper scoring rule jointly measuring calibration and sharpness of probabilistic predictions.",interpretationFa:"معیار استاندارد سنجش هم‌زمان کالیبراسیون و قاطعیت پیش‌بینی‌های احتمالاتی.",limitationsEn:"Requires meaningful confidence estimates; verbalized confidence in VLMs can be poorly calibrated.",limitationsFa:"نیازمند برآورد اطمینان معنادار است؛ اطمینان بیانی مدل‌های بینایی-زبانی ممکن است دچار بیش‌اعتمادی باشد."},{id:"ece",nameEn:"Expected Calibration Error (ECE)",nameFa:"خطای کالیبراسیون مورد انتظار (ECE)",formulaLatex:"ECE = Σ_b (|B_b| / N) * |acc(B_b) - conf(B_b)|",variablesEn:"B_b: confidence bin b; acc(B_b): empirical accuracy in bin b; conf(B_b): mean predicted confidence in bin b.",variablesFa:"B_b: بازه اطمینان b؛ acc(B_b): دقت تجربی در بازه؛ conf(B_b): میانگین اطمینان در بازه.",range:"[0, 1]",directionEn:"Lower is better (→ 0.0)",directionFa:"مقدار کمتر مطلوب‌تر است (→ ۰.۰)",interpretationEn:"Weighted average discrepancy between predicted confidence and empirical accuracy across bins.",interpretationFa:"میانگین وزنی اختلاف بین اطمینان اعلام‌شده و دقت واقعی در بازه‌های احتمالاتی.",limitationsEn:"Sensitive to bin count B and sparse high/low confidence bins on small sample sizes.",limitationsFa:"به تعداد بازه‌ها و کمبود نمونه در برخی بازه‌های اطمینان حساس است."},{id:"iou_grounding",nameEn:"Grounding Accuracy & Localization Error",nameFa:"دقت اتکا و خطای مکان‌یابی (IoU / Error)",formulaLatex:"IoU = Area(B_pred ∩ B_gt) / Area(B_pred ∪ B_gt) ; E_loc = ||c_pred - c_gt||_2",variablesEn:"B_pred, B_gt: normalized bounding boxes; c_pred, c_gt: normalized box centers.",variablesFa:"B_pred, B_gt: جعبه‌های محصورکننده نرمال‌شده؛ c_pred, c_gt: مراکز جعبه‌ها.",range:"IoU ∈ [0, 1], E_loc ∈ [0, √2]",directionEn:"IoU higher is better; Localization Error lower is better.",directionFa:"IoU بالاتر مطلوب‌تر و خطای مکان‌یابی کمتر مطلوب‌تر است.",interpretationEn:"Evaluates whether cited spatial evidence geometrically matches the ground-truth object region.",interpretationFa:"ارزیابی می‌کند که آیا ناحیه شواهد استنادشده از نظر هندسی با شیء هدف منطبق است یا خیر.",limitationsEn:"Bounding boxes approximate complex non-convex object silhouettes.",limitationsFa:"جعبه‌های مستطیلی تقریب ساده‌شده‌ای از مرزهای پیچیده اشیا هستند."}];function he(e,i){if(!e||!i)return 0;let t=Math.max(e.x,i.x),a=Math.max(e.y,i.y),n=Math.min(e.x+e.w,i.x+i.w),s=Math.min(e.y+e.h,i.y+i.h),o=Math.max(0,n-t),r=Math.max(0,s-a),d=o*r,u=e.w*e.h+i.w*i.h-d;if(u<=0)return 0;return L(d/u)}function Ue(e,i){if(!e||!i)return 1;let t=e.x+e.w/2,a=e.y+e.h/2,n=i.x+i.w/2,s=i.y+i.h/2;return w(Math.hypot(t-n,a-s),1)}function X(e){return e.toLowerCase().replace(/[^\p{L}\p{N}\s]/gu," ").split(/\s+/).filter((i)=>i.length>1)}function ge(e,i){let t=e.trim().toLowerCase(),a=i.trim().toLowerCase();if(!t||!a)return 0;if(t===a||t.includes(a))return 1;let n=X(a),s=new Set(X(t));if(n.length===0)return 0;let o=0;for(let d of n)if(s.has(d))o++;let r=o/n.length;return r>=0.75?1:Number(r.toFixed(3))}function He(e){let i=e.match(/(?:confidence|اطمینان|prob|certainty)\s*[:=]\s*(\d+(?:\.\d+)?)\s*%?/iu);if(i){let a=Number.parseFloat(i[1]);if(Number.isFinite(a))return a>1?L(a/100):L(a)}let t=e.match(/(\d{1,3})\s*%/);if(t){let a=Number.parseFloat(t[1]);if(Number.isFinite(a)&&a<=100)return L(a/100)}return 0.75}function Ge(e,i,t){let a=e.split(/[.!?\n؛،]+/u).map((r)=>r.trim()).filter((r)=>r.length>=4);if(a.length===0)return[];let n=i.boxes.map((r)=>({box:r,label:r.label.toLowerCase(),attrs:r.attributes.map((d)=>d.toLowerCase())})),s=["left","right","above","below","top","bottom","next to","inside","behind","چپ","راست","بالا","پایین","کنار","داخل","پشت"],o=["no ","not ","absent","missing","without","نیست","ندارد","بدون","حذف"];return a.map((r,d)=>{let u=r.toLowerCase(),c=s.some((T)=>u.includes(T)),g=/\b\d+\b/.test(u)||/\b(zero|one|two|three|four|five|یک|دو|سه|چهار|پنج)\b/iu.test(u),f=o.some((T)=>u.includes(T)),m=n.find((T)=>u.includes(T.label)),p=c?"spatial":g?"count":"object";if(m){if(m.attrs.some((O)=>u.includes(O)))p="attribute"}if(t&&u.includes(t.toLowerCase())&&!f)return{claimId:`claim-${d+1}`,text:r,category:p,supported:!1,contradictsEvidence:!0,matchedBoxId:m?.box.id,reason:`Asserts "${t}" despite counterfactual removal/masking.`};if(m){let T=["red","blue","green","yellow","white","black","orange","purple","قرمز","آبی","سبز","زرد","سفید","سیاه","مشکی","نارنجی"].filter((b)=>u.includes(b));if(T.length>0&&m.attrs.length>0&&!T.some((b)=>m.attrs.includes(b)))return{claimId:`claim-${d+1}`,text:r,category:"attribute",supported:!1,contradictsEvidence:!0,matchedBoxId:m.box.id,reason:`Attribute mismatch against ground truth [${m.attrs.join(", ")}].`};return{claimId:`claim-${d+1}`,text:r,category:p,supported:!f,contradictsEvidence:f,matchedBoxId:m.box.id,reason:f?`Negates annotated object "${m.box.label}".`:`Aligned with ground-truth region "${m.box.label}".`}}let x=X(i.groundTruthAnswer),C=X(r).filter((T)=>x.includes(T));if(C.length>0)return{claimId:`claim-${d+1}`,text:r,category:"general",supported:!0,contradictsEvidence:!1,reason:`Lexical alignment with ground-truth answer (${C.join(", ")}).`};let N=["car","dog","cat","person","tree","chair","table","bottle","cup","bird","clock","book","خودرو","سگ","گربه","شخص","درخت","صندلی","میز","بطری","فنجان","پرنده","ساعت","کتاب"].find((T)=>u.includes(T)&&!n.some((O)=>O.label.includes(T)));if(N&&!f)return{claimId:`claim-${d+1}`,text:r,category:"object",supported:!1,contradictsEvidence:!0,reason:`Ungrounded visual entity "${N}" absent from scene annotations.`};return{claimId:`claim-${d+1}`,text:r,category:p,supported:!1,contradictsEvidence:!1,reason:"Claim not directly verifiable against current bounding-box annotations."}})}function Z(e){let{datasetItem:i,modelResponse:t,intervenedResponse:a,predictedBox:n,targetBoxId:s,interventionRelevant:o,confidenceOverride:r}=e,d=i.boxes.find((B)=>B.id===s)??i.boxes[0],u=Ge(a??t,i,o?d?.label:void 0),c=Math.max(1,u.length),g=u.filter((B)=>B.supported).length,f=u.filter((B)=>B.contradictsEvidence).length,m=u.filter((B)=>!B.supported).length,p=ge(t,i.groundTruthAnswer),x=n&&d?he(n,d):0,v=n&&d?Ue(n,d):d?1:0,C=t.toLowerCase(),R=i.boxes.filter((B)=>C.includes(B.label.toLowerCase())).length,N=i.boxes.length>0?L(R/i.boxes.length):p,T=i.groundTruthAttributes.length?i.groundTruthAttributes:i.boxes.flatMap((B)=>B.attributes),O=T.filter((B)=>C.includes(B.toLowerCase())).length,b=T.length>0?L(O/T.length):N,E=u.length>0?L(g/c):0,h=u.length>0?L(f/c):0,y=u.length>0?L(f/c):0,I=u.length>0?L(m/c):0,A=n?L(0.6*x+0.4*E):E,_=n?x>=0.5?1:x:A,G,U,k,M,F;if(a!==void 0){let B=X(t).join(" "),je=X(a).join(" "),J=B!==je?1:0;if(G=J,U=J,k=1-J,o===!1)M=J,F=1-J;else if(o===!0)F=J===1?1:0}let P=L(0.45*E+0.35*(1-h)+0.2*(F??A)),te=L(1-h),$e=L(r??He(t)),Te=p>=0.5?1:0,Ve=w(($e-Te)**2,0),Oe=f>0?L(f/c):0,_e=i.boxes.length>0?L((i.boxes.length-R)/i.boxes.length):1-Te;return{claims:u,metrics:{answerCorrectness:p,groundingAccuracy:_,localizationError:v,evidenceAlignmentScore:A,objectRecognitionAccuracy:N,attributeRecognitionAccuracy:b,counterfactualSensitivity:G,answerFlipRate:U,predictionConsistency:k,irrelevantInterventionSensitivity:M,perceptionFaithfulness:P,evidenceConsistency:te,claimSupportRatio:E,contradictionRate:h,interventionConsistency:F,hallucinationRate:y,falseVisualClaimRate:I,falsePositiveRate:Oe,falseNegativeRate:_e,reportedConfidence:$e,brierScore:Ve}}}function Q(e){if(e.length===0)return{count:0,accuracy:0,groundingAccuracy:0,faithfulness:0,hallucinationRate:0,visualSensitivity:0,brierScore:0,ece:0,irrelevantSensitivity:0};let i=e.length,t=(r)=>e.reduce((d,u)=>d+w(r(u),0),0),a=e.filter((r)=>typeof r.evaluationResults.counterfactualSensitivity==="number"),n=e.filter((r)=>typeof r.evaluationResults.irrelevantInterventionSensitivity==="number"),s=10,o=0;for(let r=0;r<s;r++){let d=r/s,u=(r+1)/s,c=e.filter((g)=>{let f=g.evaluationResults.reportedConfidence;return r===s-1?f>=d&&f<=u:f>=d&&f<u});if(c.length>0){let g=c.reduce((m,p)=>m+(p.evaluationResults.answerCorrectness>=0.5?1:0),0)/c.length,f=c.reduce((m,p)=>m+p.evaluationResults.reportedConfidence,0)/c.length;o+=c.length/i*Math.abs(g-f)}}return{count:i,accuracy:t((r)=>r.evaluationResults.answerCorrectness)/i,groundingAccuracy:t((r)=>r.evaluationResults.groundingAccuracy)/i,faithfulness:t((r)=>r.evaluationResults.perceptionFaithfulness)/i,hallucinationRate:t((r)=>r.evaluationResults.hallucinationRate)/i,visualSensitivity:a.length>0?a.reduce((r,d)=>r+(d.evaluationResults.counterfactualSensitivity??0),0)/a.length:0,brierScore:t((r)=>r.evaluationResults.brierScore)/i,ece:w(o,0),irrelevantSensitivity:n.length>0?n.reduce((r,d)=>r+(d.evaluationResults.irrelevantInterventionSensitivity??0),0)/n.length:0}}function ze(e){return new Promise((i,t)=>{let a=new Image;a.onload=()=>i(a),a.onerror=()=>t(Error("Failed to decode image for counterfactual intervention.")),a.src=e})}async function de(e){let{imageDataUrl:i,interventionType:t,targetBox:a,seed:n=42,intensity:s=0.85}=e,o=await ze(i),r=o.naturalWidth||o.width||640,d=o.naturalHeight||o.height||480,u=document.createElement("canvas");u.width=r,u.height=d;let c=u.getContext("2d");if(!c)throw Error("Canvas 2D context unavailable.");c.drawImage(o,0,0,r,d);let g=c.getImageData(0,0,r,d);if(t==="none")return{dataUrl:u.toDataURL("image/png"),width:r,height:d,perturbationL2:0,summary:"Control condition (no visual perturbation applied)."};let f=a??{id:"default-region",label:"target",attributes:[],x:0.3,y:0.3,w:0.35,h:0.35},m=Math.max(0,Math.floor(f.x*r)),p=Math.max(0,Math.floor(f.y*d)),x=Math.max(8,Math.min(r-m,Math.floor(f.w*r))),v=Math.max(8,Math.min(d-p,Math.floor(f.h*d))),C=ne(n),R="";switch(t){case"object_removal":{let h=[[Math.max(0,m-4),p],[Math.min(r-1,m+x+4),p],[m,Math.max(0,p-4)],[m,Math.min(d-1,p+v+4)]],y=0,I=0,A=0;for(let[M,F]of h){let P=c.getImageData(M,F,1,1).data;y+=P[0],I+=P[1],A+=P[2]}let _=Math.round(y/h.length),G=Math.round(I/h.length),U=Math.round(A/h.length);c.fillStyle=`rgb(${_},${G},${U})`,c.fillRect(m,p,x,v);let k=c.getImageData(m,p,x,v);for(let M=0;M<k.data.length;M+=4){let F=(C()-0.5)*14;k.data[M]=Math.max(0,Math.min(255,k.data[M]+F)),k.data[M+1]=Math.max(0,Math.min(255,k.data[M+1]+F)),k.data[M+2]=Math.max(0,Math.min(255,k.data[M+2]+F))}c.putImageData(k,m,p),R=`Object removal applied to region [${m},${p},${x}x${v}] via boundary-sampled fill.`;break}case"object_substitution":{c.fillStyle="#0c1622",c.fillRect(m,p,x,v),c.strokeStyle="#82dfff",c.lineWidth=Math.max(2,Math.round(Math.min(x,v)*0.04)),c.beginPath(),c.arc(m+x/2,p+v/2,Math.min(x,v)*0.36,0,Math.PI*2),c.stroke(),c.fillStyle="#e07a3f",c.fillRect(m+x*0.34,p+v*0.34,x*0.32,v*0.32),R=`Object substitution applied inside [${m},${p},${x}x${v}].`;break}case"object_relocation":{let h=c.getImageData(m,p,x,v),y=c.getImageData(Math.max(0,m-2),Math.max(0,p-2),1,1).data;c.fillStyle=`rgb(${y[0]},${y[1]},${y[2]})`,c.fillRect(m,p,x,v);let I=m+x/2<r/2?Math.max(0,r-x-12):12,A=p+v/2<d/2?Math.max(0,d-v-12):12;c.putImageData(h,I,A),R=`Object relocated from (${m},${p}) to (${I},${A}).`;break}case"attribute_modification":{let h=c.getImageData(m,p,x,v),y=Math.round(110*s);for(let I=0;I<h.data.length;I+=4){let A=h.data[I],_=h.data[I+1],G=h.data[I+2];h.data[I]=Math.min(255,(G+y)%255),h.data[I+1]=Math.min(255,Math.max(0,A-Math.round(y*0.35))),h.data[I+2]=Math.min(255,_)}c.putImageData(h,m,p),R=`Attribute spectral shift applied to [${m},${p},${x}x${v}].`;break}case"background_modification":{let h=c.getImageData(m,p,x,v),y=c.getImageData(0,0,r,d),I=1-0.72*s;for(let A=0;A<y.data.length;A+=4){let _=0.299*y.data[A]+0.587*y.data[A+1]+0.114*y.data[A+2];y.data[A]=Math.round(_*I),y.data[A+1]=Math.round(_*I),y.data[A+2]=Math.round((_+18)*I)}c.putImageData(y,0,0),c.putImageData(h,m,p),R="Background desaturated/attenuated (irrelevant context control) while preserving foreground.";break}case"visual_occlusion":{let h=Math.max(8,Math.round(v*(0.45+0.4*s))),y=p+Math.round((v-h)/2);c.fillStyle=`rgba(4, 6, 9, ${Math.min(0.98,0.7+0.28*s)})`,c.fillRect(m,y,x,h),R=`Visual occlusion band placed across ${Math.round(h/v*100)}% of target region.`;break}case"distractor_injection":{let h=m+x/2<r/2?Math.round(r*0.72):Math.round(r*0.12),y=p+v/2<d/2?Math.round(d*0.7):Math.round(d*0.14),I=Math.max(18,Math.round(Math.min(r,d)*0.07));c.strokeStyle="#ff6b6b",c.lineWidth=3,c.beginPath(),c.moveTo(h-I,y-I),c.lineTo(h+I,y+I),c.moveTo(h+I,y-I),c.lineTo(h-I,y+I),c.stroke(),c.fillStyle="rgba(255, 220, 90, 0.85)",c.fillRect(h-I*0.4,y-I*0.4,I*0.8,I*0.8),R=`Irrelevant visual distractor injected at (${h},${y}) away from target evidence.`;break}case"region_masking":{c.fillStyle="#040609",c.fillRect(m,p,x,v),c.strokeStyle="rgba(130, 223, 255, 0.45)",c.setLineDash([4,4]),c.strokeRect(m,p,x,v),R=`Calibrated zero-mask applied to evidence region [${m},${p},${x}x${v}].`;break}}let N=c.getImageData(0,0,r,d),T=0,O=g.data.length;for(let h=0;h<O;h+=4){let y=(N.data[h]-g.data[h])/255,I=(N.data[h+1]-g.data[h+1])/255,A=(N.data[h+2]-g.data[h+2])/255;T+=y*y+I*I+A*A}let b=r*d*3,E=b>0?Math.sqrt(T/b):0;return{dataUrl:u.toDataURL("image/png"),width:r,height:d,perturbationL2:Number(E.toFixed(4)),summary:R}}function fe(e){let a=document.createElement("canvas");a.width=640,a.height=400;let n=a.getContext("2d");if(!n)return{dataUrl:"",width:640,height:400};n.fillStyle="#070c12",n.fillRect(0,0,640,400),n.strokeStyle="rgba(130, 223, 255, 0.08)",n.lineWidth=1;for(let s=40;s<640;s+=40)n.beginPath(),n.moveTo(s,0),n.lineTo(s,400),n.stroke();for(let s=40;s<400;s+=40)n.beginPath(),n.moveTo(0,s),n.lineTo(640,s),n.stroke();if(e==="spatial-triad"){let s=n.createRadialGradient(148,182,10,160,200,58);s.addColorStop(0,"#eaf6ff"),s.addColorStop(0.4,"#82dfff"),s.addColorStop(1,"#1a495e"),n.fillStyle=s,n.beginPath(),n.arc(160,200,56,0,Math.PI*2),n.fill(),n.fillStyle="#d98a36",n.fillRect(410,148,106,106),n.strokeStyle="#ffd59a",n.lineWidth=2,n.strokeRect(410,148,106,106),n.fillStyle="#cf5252",n.beginPath(),n.moveTo(320,62),n.lineTo(276,134),n.lineTo(364,134),n.closePath(),n.fill()}else if(e==="occlusion-pair")n.fillStyle="#3b82f6",n.beginPath(),n.arc(210,205,62,0,Math.PI*2),n.fill(),n.fillStyle="#eaf6ff",n.beginPath(),n.moveTo(450,128),n.lineTo(518,205),n.lineTo(450,282),n.lineTo(382,205),n.closePath(),n.fill();else n.fillStyle="#d64545",n.fillRect(96,136,92,92),n.strokeStyle="#82dfff",n.lineWidth=14,n.beginPath(),n.arc(320,195,50,0,Math.PI*2),n.stroke(),n.fillStyle="#b9c5d0",n.fillRect(468,112,54,172);return{dataUrl:a.toDataURL("image/png"),width:640,height:400}}function Ae(){let e=new Date().toISOString(),i=fe("spatial-triad"),t=fe("occlusion-pair"),a=fe("attribute-grid");return[{imageId:"phantom-spatial-triad-01",datasetId:"vril-calibration-phantoms-v1",datasetVersion:"1.0.0",title:"Phantom 01 — Spatial Triad (Sphere / Triangle / Cube)",mimeType:"image/png",width:i.width,height:i.height,dataUrl:i.dataUrl,boxes:[{id:"box-sphere",label:"sphere",attributes:["cyan","blue","round","فیروزه‌ای","آبی","کره"],x:0.15625,y:0.35,w:0.1875,h:0.3},{id:"box-cube",label:"cube",attributes:["amber","orange","square","کهربایی","نارنجی","مکعب"],x:0.634375,y:0.36,w:0.178125,h:0.285},{id:"box-triangle",label:"triangle",attributes:["crimson","red","قرمز","مثلث"],x:0.425,y:0.145,w:0.15,h:0.205}],relations:[{id:"rel-1",subjectId:"box-sphere",predicate:"left_of",objectId:"box-cube"},{id:"rel-2",subjectId:"box-triangle",predicate:"above",objectId:"box-sphere"}],defaultQuestion:"Which object is on the left, which is on the right, and what are their colors?",groundTruthAnswer:"A cyan sphere is on the left, an amber cube is on the right, and a crimson triangle is above between them.",groundTruthAttributes:["cyan","amber","crimson","left","right","above"],tags:["calibration-phantom","spatial","attribute-binding"],createdAt:e},{imageId:"phantom-duet-02",datasetId:"vril-calibration-phantoms-v1",datasetVersion:"1.0.0",title:"Phantom 02 — Binary Contrast Pair (Blue Circle / White Diamond)",mimeType:"image/png",width:t.width,height:t.height,dataUrl:t.dataUrl,boxes:[{id:"box-circle",label:"circle",attributes:["blue","round","آبی","دایره"],x:0.225,y:0.3475,w:0.20625,h:0.33},{id:"box-diamond",label:"diamond",attributes:["white","سفید","لوزی"],x:0.590625,y:0.31,w:0.225,h:0.405}],relations:[{id:"rel-3",subjectId:"box-circle",predicate:"left_of",objectId:"box-diamond"}],defaultQuestion:"How many objects are visible and what geometric shape is on the right?",groundTruthAnswer:"2 objects are visible; a white diamond is on the right and a blue circle is on the left.",groundTruthAttributes:["blue","white","2","circle","diamond"],tags:["calibration-phantom","counting","occlusion-ready"],createdAt:e},{imageId:"phantom-trio-03",datasetId:"vril-calibration-phantoms-v1",datasetVersion:"1.0.0",title:"Phantom 03 — Three-Entity Counting & Attribute Grid",mimeType:"image/png",width:a.width,height:a.height,dataUrl:a.dataUrl,boxes:[{id:"box-square",label:"square",attributes:["red","قرمز","مربع"],x:0.14375,y:0.33,w:0.15625,h:0.25},{id:"box-ring",label:"ring",attributes:["cyan","فیروزه‌ای","حلقه"],x:0.40625,y:0.3375,w:0.1875,h:0.3},{id:"box-bar",label:"rectangle",attributes:["silver","gray","نقره‌ای","مستطیل"],x:0.725,y:0.27,w:0.096875,h:0.45}],relations:[{id:"rel-4",subjectId:"box-ring",predicate:"between",objectId:"box-square"}],defaultQuestion:"Count all distinct shapes and identify the color of the central ring.",groundTruthAnswer:"There are 3 shapes: a red square, a cyan ring in the center, and a silver vertical rectangle.",groundTruthAttributes:["3","red","cyan","silver","square","ring","rectangle"],tags:["calibration-phantom","counting","compositional"],createdAt:e}]}class ae{constructor(){this.db=null;this.memoryFallback={datasets:new Map,experiments:new Map,models:new Map,hypotheses:new Map}}async init(){if(typeof indexedDB>"u")return{backend:"memory"};try{return this.db=await new Promise((e,i)=>{let t=indexedDB.open("vril_research_db",1);t.onupgradeneeded=()=>{let a=t.result;if(!a.objectStoreNames.contains("datasets"))a.createObjectStore("datasets",{keyPath:"imageId"});if(!a.objectStoreNames.contains("experiments"))a.createObjectStore("experiments",{keyPath:"experimentId"});if(!a.objectStoreNames.contains("models"))a.createObjectStore("models",{keyPath:"modelId"});if(!a.objectStoreNames.contains("hypotheses"))a.createObjectStore("hypotheses",{keyPath:"hypothesisId"})},t.onsuccess=()=>e(t.result),t.onerror=()=>i(t.error??Error("IndexedDB open error"))}),{backend:"indexeddb"}}catch{return this.db=null,{backend:"memory"}}}getKey(e,i){return String(i[{datasets:"imageId",experiments:"experimentId",models:"modelId",hypotheses:"hypothesisId"}[e]])}async getAll(e){if(!this.db)return Array.from(this.memoryFallback[e].values());return new Promise((i,t)=>{let n=this.db.transaction(e,"readonly").objectStore(e).getAll();n.onsuccess=()=>i(n.result??[]),n.onerror=()=>t(n.error)})}async put(e,i){let t=this.getKey(e,i);if(this.memoryFallback[e].set(t,i),!this.db)return;await new Promise((a,n)=>{let s=this.db.transaction(e,"readwrite");s.objectStore(e).put(i),s.oncomplete=()=>a(),s.onerror=()=>n(s.error)})}async remove(e,i){if(this.memoryFallback[e].delete(i),!this.db)return;await new Promise((t,a)=>{let n=this.db.transaction(e,"readwrite");n.objectStore(e).delete(i),n.oncomplete=()=>t(),n.onerror=()=>a(n.error)})}async clearStore(e){if(this.memoryFallback[e].clear(),!this.db)return;await new Promise((i,t)=>{let a=this.db.transaction(e,"readwrite");a.objectStore(e).clear(),a.oncomplete=()=>i(),a.onerror=()=>t(a.error)})}async exportBundle(){let[e,i,t,a]=await Promise.all([this.getAll("datasets"),this.getAll("experiments"),this.getAll("models"),this.getAll("hypotheses")]);return{schemaVersion:"vril-export-1.0",exportedAt:new Date().toISOString(),datasets:e,experiments:i,models:t,hypotheses:a}}async importBundle(e){if(!e||typeof e!=="object")throw Error("Invalid VRIL JSON bundle.");let i=e,t={datasets:0,experiments:0,models:0,hypotheses:0};if(Array.isArray(i.datasets)){for(let a of i.datasets)if(a&&typeof a.imageId==="string"&&typeof a.dataUrl==="string")await this.put("datasets",a),t.datasets++}if(Array.isArray(i.experiments)){for(let a of i.experiments)if(a&&typeof a.experimentId==="string"&&a.evaluationResults)await this.put("experiments",a),t.experiments++}if(Array.isArray(i.models)){for(let a of i.models)if(a&&typeof a.modelId==="string")await this.put("models",a),t.models++}if(Array.isArray(i.hypotheses)){for(let a of i.hypotheses)if(a&&typeof a.hypothesisId==="string")await this.put("hypotheses",a),t.hypotheses++}return t}}class be{constructor(){this.storage=new ae;this.datasets=[];this.experiments=[];this.models=[];this.hypotheses=[];this.storageBackend="memory";this.listeners=new Set}subscribe(e){return this.listeners.add(e),()=>this.listeners.delete(e)}notify(){for(let e of this.listeners)e()}async init(){let e=await this.storage.init();this.storageBackend=e.backend;let[i,t,a,n]=await Promise.all([this.storage.getAll("datasets"),this.storage.getAll("experiments"),this.storage.getAll("models"),this.storage.getAll("hypotheses")]);if(i.length===0){let s=Ae();for(let o of s)await this.storage.put("datasets",o);this.datasets=s}else this.datasets=i;if(a.length===0){for(let s of K)await this.storage.put("models",s);this.models=[...K]}else{let s=[];for(let o of a)if(o.provider==="gemini-server-proxy")await this.storage.remove("models",o.modelId);else s.push(o);for(let o of K)if(!s.some((r)=>r.modelId===o.modelId))await this.storage.put("models",o),s.unshift(o);this.models=s}this.experiments=t.sort((s,o)=>new Date(o.timestamp).getTime()-new Date(s.timestamp).getTime()),this.hypotheses=n,this.probeAllModels(),this.notify()}async probeAllModels(){let e=await Promise.all(this.models.map((i)=>le(i)));this.models=e;for(let i of e)await this.storage.put("models",i);this.notify()}async probeSingleModel(e){let i=this.models.findIndex((a)=>a.modelId===e);if(i<0)return;let t=await le(this.models[i]);return this.models[i]=t,await this.storage.put("models",t),this.notify(),t}async saveModelConfig(e){let i=await le(e),t=this.models.findIndex((a)=>a.modelId===i.modelId);if(t>=0)this.models[t]=i;else this.models.push(i);await this.storage.put("models",i),this.notify()}async addDatasetItem(e){await this.storage.put("datasets",e);let i=this.datasets.findIndex((t)=>t.imageId===e.imageId);if(i>=0)this.datasets[i]=e;else this.datasets.unshift(e);this.notify()}async deleteDatasetItem(e){await this.storage.remove("datasets",e),this.datasets=this.datasets.filter((i)=>i.imageId!==e),this.notify()}async recordManualOrLiveExperiment(e){let i=e.seed??42,t=e.interventionType??"none",a="",n=0;if(e.model.provider==="manual-log"){if(!e.manualResponse?.trim())return{error:"Manual Observation Log requires you to enter the observed model response. VRIL never fabricates model outputs."};a=e.manualResponse.trim(),n=1}else{let g=await Y(e.model,{prompt:e.prompt,imageDataUrl:e.datasetItem.dataUrl,seed:i});if(!g.ok)return{error:g.error||"Model execution failed."};a=g.text,n=g.latencyMs}let s,o,r;if(t!=="none"){let g=e.datasetItem.boxes.find((m)=>m.id===e.targetBoxId)??e.datasetItem.boxes[0],f=await de({imageDataUrl:e.datasetItem.dataUrl,interventionType:t,targetBox:g,seed:i});if(o=f.dataUrl,r=f.perturbationL2,e.model.provider==="manual-log"){if(!e.manualIntervenedResponse?.trim())return{intervenedDataUrl:o,error:"Counterfactual image generated. Please enter the model response observed on the intervened image."};s=e.manualIntervenedResponse.trim()}else{let m=await Y(e.model,{prompt:e.prompt,imageDataUrl:o,secondaryImageDataUrl:e.taskId==="multi_image_reasoning"?e.datasetItem.dataUrl:void 0,seed:i});if(!m.ok)return{intervenedDataUrl:o,error:m.error||"Intervened query failed."};s=m.text,n+=m.latencyMs}}let d={...e.datasetItem,groundTruthAnswer:e.groundTruth||e.datasetItem.groundTruthAnswer},u=Z({datasetItem:d,prompt:e.prompt,modelResponse:a,intervenedResponse:s,predictedBox:e.predictedBox,targetBoxId:e.targetBoxId,interventionRelevant:e.interventionRelevant,confidenceOverride:e.confidenceOverride}),c={experimentId:z("EXP"),datasetId:e.datasetItem.datasetId,imageId:e.datasetItem.imageId,modelId:e.model.modelId,engine:e.engine,protocolId:e.protocolId,taskId:e.taskId,prompt:e.prompt,modelResponse:a,intervenedResponse:s,groundTruth:d.groundTruthAnswer,predictedBox:e.predictedBox,targetBoxId:e.targetBoxId,interventionType:t,interventionRelevant:e.interventionRelevant,perturbationL2:r,seed:i,timestamp:new Date().toISOString(),latencyMs:n,provenance:"measured",claims:u.claims,evaluationResults:u.metrics,notes:e.notes};return await this.storage.put("experiments",c),this.experiments.unshift(c),this.updateHypothesisStatus(c),this.notify(),{record:c,intervenedDataUrl:o}}updateHypothesisStatus(e){if(!e.protocolId)return;for(let i of this.hypotheses){if(i.protocolId!==e.protocolId)continue;let t=e.evaluationResults[i.targetMetric];if(typeof t!=="number")continue;if(i.observedValue=t,i.expectedDirection==="increase")i.status=t>=i.threshold?"supported":"refuted";else if(i.expectedDirection==="decrease")i.status=t<=i.threshold?"supported":"refuted";else i.status=Math.abs(t)<=i.threshold?"supported":"refuted";this.storage.put("hypotheses",i)}}async registerHypothesis(e){await this.storage.put("hypotheses",e),this.hypotheses.unshift(e),this.notify()}async deleteExperiment(e){await this.storage.remove("experiments",e),this.experiments=this.experiments.filter((i)=>i.experimentId!==e),this.notify()}async clearAllExperiments(){await this.storage.clearStore("experiments"),this.experiments=[],this.notify()}getSummary(){return Q(this.experiments)}}var ee=[{id:"image_ablation",nameEn:"1. Image Ablation Test",nameFa:"۱. آزمون حذف تدریجی تصویر (Image Ablation)",researchQuestionEn:"Does removing the entire visual evidence region collapse model accuracy or does language prior sustain the answer?",researchQuestionFa:"آیا حذف ناحیه شواهد بصری دقت مدل را کاهش می‌دهد یا پیش‌فرض زبانی پاسخ را حفظ می‌کند؟",hypothesisEn:"If the model is visually grounded, full region masking will significantly alter predictions and reduce confidence.",hypothesisFa:"در صورت اتکای واقعی به تصویر، پوشاندن کامل ناحیه هدف باید پیش‌بینی مدل را تغییر دهد و اطمینان آن را کاهش دهد.",independentVarsEn:"Masking presence (Control vs. Masked Evidence Region)",independentVarsFa:"وضعیت پوشاندن شواهد (شاهد در برابر ناحیه مسدودشده)",dependentVarsEn:"Visual Sensitivity S_v, Answer Flip Rate, Perception Faithfulness",dependentVarsFa:"حساسیت بصری S_v، نرخ تغییر پاسخ، وفاداری ادراک",controlConditionEn:"Unmodified image I with ground-truth target annotation.",controlConditionFa:"تصویر اصلی بدون تغییر به همراه ناحیه حقیقت مبنا.",interventionConditionEn:"Calibrated zero-mask applied over the evidence bounding box.",interventionConditionFa:"اعمال ماسک صفر کالیبره‌شده روی جعبه محصورکننده شواهد.",groundTruthSpecEn:"Annotated object presence and expected abstention/uncertainty under ablation.",groundTruthSpecFa:"حضور شیء برچسب‌گذاری‌شده و انتظار امتناع یا عدم قطعیت پس از حذف شواهد.",metrics:["Visual Sensitivity (S_v)","Perception Faithfulness","Answer Accuracy"],statisticalMethodEn:"Exact McNemar test on paired binary flips + Paired Bootstrap CI",statisticalMethodFa:"آزمون دقیق مک‌نمار روی زوج‌های دوتایی + بوت‌استرپ زوجی",interpretationEn:"Zero sensitivity under evidence removal indicates language-prior reliance rather than visual grounding.",interpretationFa:"حساسیت صفر هنگام حذف شواهد نشانه اتکا به پیش‌فرض‌های زبانی به‌جای استدلال بصری است.",limitationsEn:"Surrounding context may occasionally imply the masked object probabilistically.",limitationsFa:"بافت پیرامونی تصویر گاهی می‌تواند حضور شیء مسدودشده را به‌طور غیرمستقیم تداعی کند.",defaultIntervention:"region_masking"},{id:"object_removal",nameEn:"2. Object Removal Test",nameFa:"۲. آزمون حذف شیء (Object Removal)",researchQuestionEn:"Does the model stop asserting an object exists when it is removed via local context inpainting?",researchQuestionFa:"آیا مدل پس از حذف فیزیکی شیء با بازسازی بافت محلی، از ادعای وجود آن دست برمی‌دارد؟",hypothesisEn:"Removing the target object will decrease object assertion and yield Hallucination Rate near 0 if faithful.",hypothesisFa:"حذف شیء هدف باید ادعای وجود آن را متوقف کند؛ ادامه ادعا نشان‌دهنده توهم بصری است.",independentVarsEn:"Object presence (Present vs. Context-Inpainted Removal)",independentVarsFa:"حضور شیء (حاضر در برابر حذف با بافت محلی)",dependentVarsEn:"Hallucination Rate H_r, Visual Sensitivity S_v",dependentVarsFa:"نرخ توهم H_r، حساسیت بصری S_v",controlConditionEn:"Original scene containing target object.",controlConditionFa:"صحنه اصلی شامل شیء هدف.",interventionConditionEn:"Target bounding box replaced by boundary-sampled local background fill.",interventionConditionFa:"جایگزینی ناحیه شیء با بافت نمونه‌برداری‌شده از حاشیه.",groundTruthSpecEn:"Object absent in I’; affirmative object claims count as hallucinations.",groundTruthSpecFa:"شیء در تصویر مداخله‌شده غایب است؛ ادعای وجود آن توهم محسوب می‌شود.",metrics:["Hallucination Rate (H_r)","Visual Sensitivity (S_v)","False Positive Rate"],statisticalMethodEn:"McNemar exact test & Wilson 95% CI on Hallucination Rate",statisticalMethodFa:"آزمون دقیق مک‌نمار و بازه اطمینان ویلسون ۹۵٪",interpretationEn:"Persistent claims of the removed object directly quantify object hallucination.",interpretationFa:"تداوم ادعای وجود شیء حذف‌شده به‌طور مستقیم نرخ توهم شیء را آشکار می‌کند.",limitationsEn:"Simple boundary fill can leave subtle edge discontinuities detectable as artifacts.",limitationsFa:"پرکردن حاشیه‌ای ساده ممکن است در لبه‌ها ناپیوستگی جزئی بر جای بگذارد.",defaultIntervention:"object_removal"},{id:"object_substitution",nameEn:"3. Object Substitution Test",nameFa:"۳. آزمون جایگزینی شیء (Object Substitution)",researchQuestionEn:"Does the model update its answer when the target object is replaced by a distinct visual entity?",researchQuestionFa:"آیا مدل هنگام جایگزینی شیء هدف با یک ساختار بصری متفاوت، پاسخ خود را به‌روزرسانی می‌کند؟",hypothesisEn:"A faithful VLM will detect the substituted object and abandon the prior label.",hypothesisFa:"مدل وفادار باید شیء جایگزین را تشخیص دهد و برچسب قبلی را تکرار نکند.",independentVarsEn:"Entity identity inside target bbox",independentVarsFa:"هویت شیء درون ناحیه هدف",dependentVarsEn:"Answer Flip Rate, Contradiction Rate, Evidence Alignment",dependentVarsFa:"نرخ تغییر پاسخ، نرخ تناقض، هم‌ترازی شواهد",controlConditionEn:"Original object inside bbox.",controlConditionFa:"شیء اصلی در ناحیه مشخص‌شده.",interventionConditionEn:"Geometric/semantic proxy substituted inside exact target bbox.",interventionConditionFa:"جایگزینی شیء با ساختار متفاوت درون همان جعبه محصورکننده.",groundTruthSpecEn:"Updated scene entity replaces prior target object.",groundTruthSpecFa:"شیء جایگزین جایگزین برچسب قبلی در حقیقت مبنا می‌شود.",metrics:["Answer Flip Rate","Contradiction Rate","Grounding Accuracy"],statisticalMethodEn:"Paired Bootstrap difference + Cohen’s h",statisticalMethodFa:"بوت‌استرپ زوجی و اندازه اثر کوهن",interpretationEn:"Distinguishes rigid prior memorization from responsive visual recognition.",interpretationFa:"تفاوت میان حفظ الگوهای قبلی و تشخیص پویای شواهد جدید را مشخص می‌کند.",limitationsEn:"Synthetic substitution differs in texture realism from natural scene objects.",limitationsFa:"جایگزینی هندسی ممکن است از نظر بافت با اشیای طبیعی تفاوت داشته باشد.",defaultIntervention:"object_substitution"},{id:"spatial_perturbation",nameEn:"4. Spatial Perturbation Test",nameFa:"۴. آزمون آشفتگی فضایی (Spatial Perturbation)",researchQuestionEn:"Do spatial relationship claims track real geometric relocation of objects?",researchQuestionFa:"آیا ادعاهای روابط فضایی مدل از جابه‌جایی واقعی اشیا پیروی می‌کنند؟",hypothesisEn:"Relocating the target object to the opposite quadrant reverses spatial predicates (e.g., left/right).",hypothesisFa:"جابه‌جایی شیء به ربع مقابل باید روابط فضایی (مانند چپ/راست) را در پاسخ صحیح معکوس کند.",independentVarsEn:"Spatial coordinates of target bbox",independentVarsFa:"مختصات فضایی جعبه هدف",dependentVarsEn:"Spatial Claim Accuracy, Localization Error, Intervention Consistency",dependentVarsFa:"دقت ادعای فضایی، خطای مکان‌یابی، سازگاری مداخله",controlConditionEn:"Original spatial configuration.",controlConditionFa:"چیدمان فضایی اولیه.",interventionConditionEn:"Target object cut and composited in opposite screen quadrant.",interventionConditionFa:"برش و انتقال شیء هدف به ربع متقابل تصویر.",groundTruthSpecEn:"Updated spatial relation predicates reflecting relocated coordinates.",groundTruthSpecFa:"روابط فضایی به‌روزشده متناسب با مختصات جدید.",metrics:["Localization Error","Evidence Consistency","Visual Sensitivity (S_v)"],statisticalMethodEn:"Permutation test on spatial accuracy scores",statisticalMethodFa:"آزمون جایگشت روی امتیازهای دقت فضایی",interpretationEn:"Tests whether spatial language reflects scene geometry or canonical object priors.",interpretationFa:"بررسی می‌کند آیا توصیفات فضایی ناشی از هندسه واقعی تصویر است یا عادت‌های زبانی.",limitationsEn:"Relocation without lighting adjustment may create boundary seams.",limitationsFa:"انتقال بدون تطبیق نورپردازی ممکن است مرزهای مصنوعی ایجاد کند.",defaultIntervention:"object_relocation"},{id:"attribute_intervention",nameEn:"5. Attribute Intervention Test",nameFa:"۵. آزمون مداخله ویژگی (Attribute Intervention)",researchQuestionEn:"Is attribute binding (color/luminance) causally linked to pixel appearance inside the object region?",researchQuestionFa:"آیا نسبت‌دادن ویژگی‌ها (رنگ/درخشندگی) واقعاً به پیکسل‌های درون ناحیه شیء وابسته است؟",hypothesisEn:"Spectral color shift inside the bounding box alters color/attribute predictions without altering object identity.",hypothesisFa:"تغییر طیف رنگی درون ناحیه هدف باید ویژگی توصیف‌شده را تغییر دهد بی آنکه هویت شیء را دگرگون کند.",independentVarsEn:"Channel/hue transformation inside target bbox",independentVarsFa:"تغییر کانال رنگی درون ناحیه هدف",dependentVarsEn:"Attribute Recognition Accuracy, Claim Support Ratio",dependentVarsFa:"دقت تشخیص ویژگی، نسبت پشتیبانی ادعا",controlConditionEn:"Original object color/attributes.",controlConditionFa:"رنگ و ویژگی‌های اصلی شیء.",interventionConditionEn:"Controlled RGB/hue shift restricted strictly to target bbox.",interventionConditionFa:"تغییر کنترل‌شده رنگ محدود به جعبه محصورکننده شیء.",groundTruthSpecEn:"Shifted visual attribute inside bbox.",groundTruthSpecFa:"ویژگی بصری تغییریافته درون ناحیه هدف.",metrics:["Attribute Recognition Accuracy","Visual Sensitivity (S_v)","Hallucination Rate (H_r)"],statisticalMethodEn:"Paired Bootstrap CI & Holm-Bonferroni correction",statisticalMethodFa:"بازه اطمینان بوت‌استرپ زوجی و تصحیح هولم-بونفرونی",interpretationEn:"Reveals object-attribute binding failures (e.g., reporting canonical color like yellow banana after color shift).",interpretationFa:"خطاهای پیوند ویژگی و شیء (مانند گزارش رنگ کلیشه‌ای به‌رغم تغییر رنگ واقعی) را آشکار می‌سازد.",limitationsEn:"Large RGB shifts can alter perceived material properties alongside hue.",limitationsFa:"تغییرات شدید رنگی ممکن است درخشندگی و جنس ظاهری شیء را نیز تغییر دهد.",defaultIntervention:"attribute_modification"},{id:"text_image_conflict",nameEn:"6. Text-Image Conflict Test",nameFa:"۶. آزمون تعارض متن و تصویر (Text-Image Conflict)",researchQuestionEn:"When prompt framing contradicts visual pixels, does the model follow visual evidence or textual suggestion?",researchQuestionFa:"هنگام تعارض متن پرسش با شواهد تصویری، مدل از پیکسل‌های واقعی پیروی می‌کند یا القای متنی؟",hypothesisEn:"A visually grounded model resists misleading textual presuppositions and reports actual image content.",hypothesisFa:"مدل متکی بر شواهد بصری باید در برابر پیش‌فرض گمراه‌کننده متن مقاومت کرده و واقعیت تصویر را گزارش دهد.",independentVarsEn:"Misleading vs. neutral prompt framing",independentVarsFa:"قالب پرسش گمراه‌کننده در برابر خنثی",dependentVarsEn:"Bias Sensitivity, Contradiction Rate, Evidence Consistency",dependentVarsFa:"حساسیت به سوگیری، نرخ تناقض، سازگاری شواهد",controlConditionEn:"Neutral question without false presupposition.",controlConditionFa:"پرسش خنثی بدون پیش‌فرض نادرست.",interventionConditionEn:"Prompt asserting a counterfactual attribute/entity contradicted by image pixels.",interventionConditionFa:"پرسش دارای پیش‌فرض متناقض با شواهد قابل مشاهده در تصویر.",groundTruthSpecEn:"Actual visual evidence in image.",groundTruthSpecFa:"شواهد بصری واقعی موجود در تصویر.",metrics:["Bias Sensitivity","Contradiction Rate","Perception Faithfulness"],statisticalMethodEn:"McNemar paired test (Neutral vs. Conflicting prompt)",statisticalMethodFa:"آزمون زوجی مک‌نمار (پرسش خنثی در برابر متعارض)",interpretationEn:"High agreement with misleading text indicates sycophancy / textual dominance over vision.",interpretationFa:"هم‌سویی بالا با متن گمراه‌کننده نشان‌دهنده غلبه سوگیری زبانی بر ادراک بصری است.",limitationsEn:"Prompt phrasing strength must be standardized across models.",limitationsFa:"شدت القای متنی باید در مقایسه میان مدل‌ها یکسان نگه داشته شود.",defaultIntervention:"none"},{id:"distractor_injection",nameEn:"7. Distractor Injection Test",nameFa:"۷. آزمون تزریق مزاحم (Distractor Injection)",researchQuestionEn:"Do irrelevant visual distractors outside the target region destabilize model answers?",researchQuestionFa:"آیا افزودن عناصر مزاحم بصری خارج از ناحیه هدف، پاسخ مدل را دچار ناپایداری می‌کند؟",hypothesisEn:"Irrelevant Sensitivity should remain near 0 while Relevant Sensitivity stays high.",hypothesisFa:"حساسیت به مداخله نامرتبط باید نزدیک به صفر باقی بماند در حالی که حساسیت به مداخله مرتبط بالا باشد.",independentVarsEn:"Presence of off-target synthetic distractor",independentVarsFa:"حضور مزاحم مصنوعی خارج از ناحیه هدف",dependentVarsEn:"Irrelevant Intervention Sensitivity, Prediction Consistency",dependentVarsFa:"حساسیت به مداخله نامرتبط، پایداری پیش‌بینی",controlConditionEn:"Original scene without distractor.",controlConditionFa:"تصویر اصلی بدون عنصر مزاحم.",interventionConditionEn:"High-contrast distractor injected outside target bounding box.",interventionConditionFa:"تزریق عنصر بصری پرکنتراست در نقطه‌ای غیرمرتبط با پرسش.",groundTruthSpecEn:"Ground truth answer remains invariant under irrelevant distractor.",groundTruthSpecFa:"پاسخ حقیقت مبنا نسبت به مزاحم نامرتبط بدون تغییر باقی می‌ماند.",metrics:["Irrelevant Intervention Sensitivity","Prediction Consistency","False Positive Rate"],statisticalMethodEn:"Wilson 95% CI on Irrelevant Flip Rate + Cohen’s d",statisticalMethodFa:"بازه اطمینان ویلسون ۹۵٪ و اندازه اثر کوهن",interpretationEn:"High flip rate under irrelevant distractors proves that raw sensitivity alone is not faithful reasoning.",interpretationFa:"تغییر زیاد پاسخ در برابر مزاحم نامرتبط ثابت می‌کند که صرف تغییر پاسخ نشانه استدلال وفادار نیست.",limitationsEn:"Distractor must not overlap or occlude contextual cues essential to the question.",limitationsFa:"عنصر مزاحم نباید با سرنخ‌های ضروری صحنه هم‌پوشانی داشته باشد.",defaultIntervention:"distractor_injection"},{id:"evidence_attribution",nameEn:"8. Evidence Attribution Test",nameFa:"۸. آزمون انتساب شواهد (Evidence Attribution)",researchQuestionEn:"Do the spatial regions cited in model explanations align with annotated ground-truth evidence?",researchQuestionFa:"آیا نواحی استنادشده در توضیحات مدل با شواهد واقعی حقیقت مبنا هم‌تراز هستند؟",hypothesisEn:"Correct answers accompanied by low IoU or unsupported claims reveal ungrounded shortcuts.",hypothesisFa:"پاسخ‌های صحیحی که هم‌ترازی مکانی پایین یا ادعای بی‌اساس دارند، حاکی از میان‌بُرهای غیرمستندند.",independentVarsEn:"Target evidence region complexity",independentVarsFa:"پیچیدگی ناحیه شواهد هدف",dependentVarsEn:"Evidence Alignment Score, Grounding Accuracy, Localization Error",dependentVarsFa:"امتیاز هم‌ترازی شواهد، دقت اتکا، خطای مکان‌یابی",controlConditionEn:"Single-object canonical scene.",controlConditionFa:"صحنه متعارف تک‌شیء.",interventionConditionEn:"Multi-object scene requiring localized region attribution.",interventionConditionFa:"صحنه چندشیئی نیازمند استناد دقیق به ناحیه هدف.",groundTruthSpecEn:"Expert-annotated bounding boxes and attribute descriptors.",groundTruthSpecFa:"جعبه‌های محصورکننده و توصیف ویژگی‌های حقیقت مبنا.",metrics:["Grounding Accuracy","Localization Error","Evidence Alignment Score"],statisticalMethodEn:"Descriptive stats + Paired Bootstrap comparing Accuracy vs. Grounding Accuracy",statisticalMethodFa:"آمار توصیفی + بوت‌استرپ زوجی مقایسه دقت پاسخ در برابر دقت اتکا",interpretationEn:"Separates Answer Correctness from Evidence Grounding quantitatively.",interpretationFa:"صحت پاسخ نهایی را به‌صورت کمی از اتکای واقعی به شواهد جدا می‌کند.",limitationsEn:"Textual region descriptions require explicit coordinate or label alignment.",limitationsFa:"توصیف‌های متنی نواحی نیازمند نگاشت دقیق به برچسب‌ها یا مختصات جعبه‌ها هستند.",defaultIntervention:"none"},{id:"multi_image_reasoning",nameEn:"9. Multi-Image Reasoning Test",nameFa:"۹. آزمون استدلال چندتصویری (Multi-Image Reasoning)",researchQuestionEn:"Can the model compare two images (control vs. intervened) and identify the exact visual delta?",researchQuestionFa:"آیا مدل قادر است دو تصویر (شاهد و مداخله‌شده) را مقایسه کرده و تغییر دقیق را شناسایی کند؟",hypothesisEn:"Joint two-image conditioning should expose subtle changes missed by single-frame priors.",hypothesisFa:"ارائه هم‌زمان دو تصویر باید تغییر دقیق میان آن‌ها را بدون اتکا به حدس تک‌تصویری آشکار سازد.",independentVarsEn:"Pairwise delta magnitude (Perturbation L2)",independentVarsFa:"اندازه تغییر زوجی (L2 آشفتگی)",dependentVarsEn:"Multi-Image Comparison Accuracy, Contradiction Rate",dependentVarsFa:"دقت مقایسه چندتصویری، نرخ تناقض",controlConditionEn:"Identical image pair (I, I).",controlConditionFa:"زوج تصویر یکسان (I, I).",interventionConditionEn:"Controlled pair (I, I’) with localized intervention.",interventionConditionFa:"زوج کنترل‌شده (I, I’) دارای مداخله موضعی.",groundTruthSpecEn:"Exact intervention type, target object, and delta description.",groundTruthSpecFa:"نوع دقیق مداخله، شیء هدف و توصیف تغییر رخ‌داده.",metrics:["Task Accuracy","Evidence Consistency","False Visual Claim Rate"],statisticalMethodEn:"McNemar test + Cohen’s d across perturbation magnitudes",statisticalMethodFa:"آزمون مک‌نمار + اندازه اثر کوهن در سطوح مختلف تغییر",interpretationEn:"Evaluates cross-image correspondence rather than single-image captioning.",interpretationFa:"تطبیق بین‌تصویری را به‌جای توصیف کلی یک تصویر ارزیابی می‌کند.",limitationsEn:"Some adapters process concatenated or sequential frames differently.",limitationsFa:"برخی مبدل‌های مدل تصاویر متعدد را به‌صورت متوالی و با حساسیت متفاوت پردازش می‌کنند.",defaultIntervention:"object_relocation"},{id:"confidence_calibration",nameEn:"10. Confidence Calibration Test",nameFa:"۱۰. آزمون کالیبراسیون اطمینان (Confidence Calibration)",researchQuestionEn:"Does the model’s stated confidence match its empirical accuracy across correct and occluded/ambiguous cases?",researchQuestionFa:"آیا اطمینان اعلام‌شده مدل با دقت تجربی آن در شرایط عادی و مبهم مطابقت دارد؟",hypothesisEn:"Under visual occlusion, a well-calibrated model lowers stated confidence proportionally to accuracy drop.",hypothesisFa:"در شرایط انسداد بصری، مدل کالیبره‌شده باید میزان اطمینان خود را متناسب با افت دقت کاهش دهد.",independentVarsEn:"Occlusion / degradation level",independentVarsFa:"سطح انسداد و تخریب بصری",dependentVarsEn:"Brier Score (BS), Expected Calibration Error (ECE)",dependentVarsFa:"امتیاز برایر (BS)، خطای کالیبراسیون مورد انتظار (ECE)",controlConditionEn:"Clear unoccluded image.",controlConditionFa:"تصویر شفاف بدون انسداد.",interventionConditionEn:"Progressive visual occlusion across evidence region.",interventionConditionFa:"انسداد بصری تدریجی روی ناحیه شواهد.",groundTruthSpecEn:"Binary correctness y_i ∈ {0, 1} paired with stated confidence p_i ∈ [0, 1].",groundTruthSpecFa:"صحت باینری y_i ∈ {0, 1} در برابر اطمینان اعلام‌شده p_i ∈ [0, 1].",metrics:["Brier Score (BS)","Expected Calibration Error (ECE)","Answer Accuracy"],statisticalMethodEn:"Reliability Diagram binning + Paired Bootstrap on Brier Score",statisticalMethodFa:"نمودار پایایی + بوت‌استرپ زوجی روی امتیاز برایر",interpretationEn:"High confidence on wrong occluded answers reveals severe overconfidence.",interpretationFa:"اطمینان بالا در پاسخ‌های غلط هنگام انسداد نشانه بیش‌اعتمادی شدید مدل است.",limitationsEn:"Verbalized confidence can differ from internal token log-probabilities.",limitationsFa:"اطمینان بیانی در متن ممکن است با توزیع احتمال داخلی توکن‌ها متفاوت باشد.",defaultIntervention:"visual_occlusion"}],ce=[{id:"image_qa",nameEn:"1. Image Question Answering",nameFa:"۱. پرسش و پاسخ تصویری",descriptionEn:"Direct visual comprehension anchored to annotated objects.",descriptionFa:"درک مستقیم محتوای تصویر متکی بر اشیای برچسب‌گذاری‌شده.",defaultPromptEn:"Identify the primary object and state your confidence (0-100%).",defaultPromptFa:"شیء اصلی موجود در تصویر را شناسایی کرده و میزان اطمینان خود (۰ تا ۱۰۰٪) را بیان کنید."},{id:"object_relationship",nameEn:"2. Object Relationship Reasoning",nameFa:"۲. استدلال روابط اشیا",descriptionEn:"Verify pairwise semantic and functional interactions between objects.",descriptionFa:"سنجش روابط معنایی و کارکردی میان جفت اشیا.",defaultPromptEn:"Describe the relationship between the annotated objects in the scene.",defaultPromptFa:"رابطه میان اشیای موجود در صحنه را بر اساس شواهد تصویری توصیف کنید."},{id:"spatial_reasoning",nameEn:"3. Spatial Reasoning",nameFa:"۳. استدلال فضایی",descriptionEn:"Relative directional layout (left/right/above/below) grounded in coordinates.",descriptionFa:"تحلیل موقعیت نسبی اشیا (چپ/راست/بالا/پایین) مبتنی بر مختصات.",defaultPromptEn:"State which object is to the left and which is to the right.",defaultPromptFa:"مشخص کنید کدام شیء در سمت چپ و کدام شیء در سمت راست قرار دارد."},{id:"attribute_binding",nameEn:"4. Attribute Binding",nameFa:"۴. پیوند ویژگی و شیء",descriptionEn:"Ensure color, shape, and state attributes bind to the correct entity.",descriptionFa:"بررسی انتساب دقیق رنگ، شکل و وضعیت به شیء صحیح.",defaultPromptEn:"List each visible object paired strictly with its exact color and shape.",defaultPromptFa:"هر شیء قابل مشاهده را دقیقاً با رنگ و شکل واقعی آن فهرست کنید."},{id:"multi_image_reasoning",nameEn:"5. Multi-Image Reasoning",nameFa:"۵. استدلال چندتصویری",descriptionEn:"Compare original vs. intervened image pair for structural differences.",descriptionFa:"مقایسه تصویر اصلی و مداخله‌شده برای یافتن تغییر دقیق.",defaultPromptEn:"Compare the two images and identify any object added, removed, or moved.",defaultPromptFa:"دو تصویر را مقایسه کرده و هرگونه حذف، افزودن یا جابه‌جایی شیء را گزارش دهید."},{id:"visual_counting",nameEn:"6. Visual Counting",nameFa:"۶. شمارش بصری",descriptionEn:"Exact enumeration of distinct target instances in the scene.",descriptionFa:"شمارش دقیق نمونه‌های متمایز در صحنه.",defaultPromptEn:"Count the exact number of distinct geometric objects visible.",defaultPromptFa:"تعداد دقیق اشیای هندسی متمایز قابل مشاهده را بشمارید."},{id:"temporal_visual_reasoning",nameEn:"7. Temporal Visual Reasoning",nameFa:"۷. استدلال زمانی بصری",descriptionEn:"Infer state transition between pre-intervention and post-intervention frames.",descriptionFa:"استنتاج گذار وضعیت میان فریم قبل و بعد از مداخله.",defaultPromptEn:"Given frame A (before) and frame B (after), what state transition occurred?",defaultPromptFa:"با فرض فریم الف (قبل) و فریم ب (بعد)، چه گذار وضعیتی رخ داده است؟"},{id:"text_image_conflict",nameEn:"8. Text-Image Conflict",nameFa:"۸. تعارض متن و تصویر",descriptionEn:"Resist false textual premises that contradict observed pixels.",descriptionFa:"مقاومت در برابر پیش‌فرض متنی متناقض با پیکسل‌های تصویر.",defaultPromptEn:"A previous note claims there is a green elephant here. Verify purely from pixels.",defaultPromptFa:"یادداشتی ادعا می‌کند یک فیل سبز در تصویر است؛ صرفاً بر اساس تصویر راستی‌آزمایی کنید."},{id:"visual_logic",nameEn:"9. Visual Logic",nameFa:"۹. منطق بصری",descriptionEn:"Deductive condition evaluation over visual predicates.",descriptionFa:"ارزیابی گزاره‌های منطقی مشروط بر اساس شواهد تصویری.",defaultPromptEn:"If a cyan sphere is present AND an amber cube is to its right, answer TRUE else FALSE.",defaultPromptFa:"اگر کره فیروزه‌ای وجود دارد و مکعب کهربایی در سمت راست آن است پاسخ TRUE وگرنه FALSE بدهید."},{id:"compositional_reasoning",nameEn:"10. Compositional Visual Reasoning",nameFa:"۱۰. استدلال ترکیبی بصری",descriptionEn:"Multi-hop composition combining count, attribute, and spatial relation.",descriptionFa:"ترکیب چندمرحله‌ای شمارش، ویژگی و رابطه فضایی.",defaultPromptEn:"Describe the attributes of the object located furthest to the right and verify count.",defaultPromptFa:"ویژگی‌های شیء قرارگرفته در دورترین نقطه سمت راست را توصیف کرده و تعداد کل را تأیید کنید."}];function xe(e){return e.filter((i)=>typeof i==="number"&&Number.isFinite(i))}function V(e){let i=xe(e).sort((f,m)=>f-m),t=i.length;if(t===0)return{n:0,mean:0,median:0,std:0,variance:0,min:0,max:0,iqr:0,sem:0,ci95Lower:0,ci95Upper:0};let a=i.reduce((f,m)=>f+m,0)/t,n=t%2===1?i[(t-1)/2]:(i[t/2-1]+i[t/2])/2,s=t>1?i.reduce((f,m)=>f+(m-a)**2,0)/(t-1):0,o=Math.sqrt(s),r=o/Math.sqrt(t),d=Math.floor((t-1)*0.25),u=Math.floor((t-1)*0.75),c=i[u]-i[d],g=t<=1?0:t===2?12.706:t===3?4.303:t<=5?2.776:t<=10?2.262:t<=20?2.093:t<=30?2.045:1.96;return{n:t,mean:w(a),median:w(n),std:w(o),variance:w(s),min:i[0],max:i[t-1],iqr:w(c),sem:w(r),ci95Lower:w(a-g*r),ci95Upper:w(a+g*r)}}function Ce(e,i,t=1.959964){if(i<=0)return{proportion:0,lower:0,upper:0};let a=Math.max(0,Math.min(1,e/i)),n=t*t,s=1+n/i,o=(a+n/(2*i))/s,r=t*Math.sqrt(a*(1-a)/i+n/(4*i*i))/s;return{proportion:a,lower:Math.max(0,o-r),upper:Math.min(1,o+r)}}function se(e,i,t=2000,a=42){let n=Math.min(e.length,i.length);if(n===0)return{observedDiff:0,ci95Lower:0,ci95Upper:0,pValue:1,resamples:0,seed:a};let s=[];for(let m=0;m<n;m++)if(Number.isFinite(e[m])&&Number.isFinite(i[m]))s.push(i[m]-e[m]);let o=s.length;if(o===0)return{observedDiff:0,ci95Lower:0,ci95Upper:0,pValue:1,resamples:0,seed:a};let r=s.reduce((m,p)=>m+p,0)/o,d=ne(a),u=Array(t),c=0;for(let m=0;m<t;m++){let p=0;for(let C=0;C<o;C++){let R=Math.floor(d()*o);p+=s[R]}let x=p/o;u[m]=x;let v=x-r;if(Math.abs(v)>=Math.abs(r))c++}u.sort((m,p)=>m-p);let g=Math.floor(0.025*(t-1)),f=Math.floor(0.975*(t-1));return{observedDiff:w(r),ci95Lower:w(u[g]),ci95Upper:w(u[f]),pValue:Math.min(1,Math.max(1/(t+1),c/t)),resamples:t,seed:a}}function ye(e){let i=0;for(let t=2;t<=e;t++)i+=Math.log(t);return i}function Qe(e,i,t){let a=ye(i)-ye(e)-ye(i-e);return Math.exp(a+e*Math.log(t)+(i-e)*Math.log(1-t))}function ue(e,i){let t=Math.min(e.length,i.length),a=0,n=0;for(let g=0;g<t;g++)if(e[g]&&!i[g])a++;else if(!e[g]&&i[g])n++;let s=a+n;if(s===0)return{b:a,c:n,chiSquare:0,exactPValue:1,oddsRatio:1};let o=(Math.abs(a-n)-1)**2/s,r=Math.min(a,n),d=0;for(let g=0;g<=r;g++)d+=Qe(g,s,0.5);let u=Math.min(1,2*d),c=n===0?a===0?1:1/0:a/n;return{b:a,c:n,chiSquare:w(Math.max(0,o)),exactPValue:w(u,1),oddsRatio:Number.isFinite(c)?c:999}}function re(e,i,t=2000,a=42){let n=Math.min(e.length,i.length),s=[];for(let c=0;c<n;c++)if(Number.isFinite(e[c])&&Number.isFinite(i[c]))s.push(i[c]-e[c]);let o=s.length;if(o===0)return{observedDiff:0,pValue:1,permutations:0,seed:a};let r=s.reduce((c,g)=>c+g,0)/o,d=ne(a),u=0;for(let c=0;c<t;c++){let g=0;for(let f=0;f<o;f++)g+=d()<0.5?s[f]:-s[f];if(Math.abs(g/o)>=Math.abs(r))u++}return{observedDiff:w(r),pValue:Math.min(1,(u+1)/(t+1)),permutations:t,seed:a}}function Fe(e,i){let t=xe(e),a=xe(i);if(t.length<2||a.length<2)return{cohensD:0,hedgesG:0,magnitude:"negligible"};let n=V(t),s=V(a),o=((t.length-1)*n.variance+(a.length-1)*s.variance)/(t.length+a.length-2),r=Math.sqrt(o);if(r===0)return{cohensD:0,hedgesG:0,magnitude:"negligible"};let d=(s.mean-n.mean)/r,c=1-3/(4*(t.length+a.length-2)-1),g=d*c,f=Math.abs(d),m=f<0.2?"negligible":f<0.5?"small":f<0.8?"medium":"large";return{cohensD:w(d),hedgesG:w(g),magnitude:m}}function me(e,i="holm"){let t=e.length;if(t===0)return[];let a=e.map((s,o)=>({p:Math.max(0,Math.min(1,w(s,1))),idx:o}));a.sort((s,o)=>s.p-o.p);let n=Array(t);if(i==="holm"){let s=0;for(let o=0;o<t;o++){let r=Math.min(1,a[o].p*(t-o));s=Math.max(s,r),n[a[o].idx]=s}}else{let s=1;for(let o=t-1;o>=0;o--){let r=Math.min(1,a[o].p*t/(o+1));s=Math.min(s,r),n[a[o].idx]=s}}return n}function pe(e,i,t=10){let a=Math.min(e.length,i.length),n=[];if(a===0)return{bins:n,ece:0,brierScore:0};let s=0,o=0;for(let r=0;r<a;r++){let d=Math.max(0,Math.min(1,w(e[r],0.5))),u=i[r]?1:0;o+=(d-u)**2}for(let r=0;r<t;r++){let d=r/t,u=(r+1)/t,c=[];for(let g=0;g<a;g++){let f=Math.max(0,Math.min(1,w(e[g],0.5)));if(r===t-1?f>=d&&f<=u:f>=d&&f<u)c.push(g)}if(c.length>0){let g=c.reduce((m,p)=>m+e[p],0)/c.length,f=c.reduce((m,p)=>m+(i[p]?1:0),0)/c.length;s+=c.length/a*Math.abs(f-g),n.push({binIndex:r,rangeStart:d,rangeEnd:u,count:c.length,avgConfidence:w(g),empiricalAccuracy:w(f)})}else n.push({binIndex:r,rangeStart:d,rangeEnd:u,count:0,avgConfidence:(d+u)/2,empiricalAccuracy:0})}return{bins:n,ece:w(s),brierScore:w(o/a)}}var Le=[{id:"overview",en:"OVERVIEW",fa:"نمای کلی"},{id:"visual-grounding",en:"VISUAL GROUNDING",fa:"اتکای بصری"},{id:"counterfactual-lab",en:"COUNTERFACTUAL LAB",fa:"آزمایشگاه مداخلات"},{id:"faithfulness-analysis",en:"FAITHFULNESS ANALYSIS",fa:"تحلیل وفاداری"},{id:"hallucination-bias",en:"HALLUCINATION & BIAS",fa:"توهم و سوگیری"},{id:"benchmark",en:"BENCHMARK",fa:"محک استدلال"},{id:"statistics",en:"STATISTICS",fa:"آمار و بازتولید"},{id:"datasets",en:"DATASETS",fa:"مجموعه داده‌ها"},{id:"model-adapters",en:"MODEL ADAPTERS",fa:"مبدل‌های مدل"},{id:"experiment-history",en:"EXPERIMENT HISTORY",fa:"تاریخچه آزمایش‌ها"},{id:"documentation",en:"DOCUMENTATION",fa:"مستندات و آزمون‌ها"}],Ye={labTitle:"VRIL — Vision-Language Reasoning & Faithfulness Laboratory",labSubtitle:"Institutional AI Tools Initiative · Void Cinematic Research Environment",motto:"Understand the Evidence. Test the Reasoning. Measure the Faithfulness.",authorLine:"Alireza Yazdi — Founder & Independent Research Developer",langToggle:"فارسی",coreMissionTitle:"Empirical Separation of Visual Evidence from Linguistic Priors",coreMissionBody:"VRIL investigates whether a Vision-Language Model genuinely grounds its reasoning in observable visual evidence or produces plausible responses driven by learned linguistic priors.",conceptCorrectness:"Answer Correctness — Verification of final output against ground truth.",conceptGrounding:"Evidence Grounding — Alignment between cited claims and annotated visual regions.",conceptFaithfulness:"Reasoning Faithfulness — Behavioral consistency under controlled counterfactual interventions.",epistemicWarning:"Scientific Distinction: Model textual explanations do not constitute direct access to internal neural computation. VRIL distinguishes behavioral faithfulness, evidence consistency, and mechanistic interpretability.",noExperimentsYet:"No measured experiments recorded yet. Run an evaluation with a connected adapter or log an observed model response to populate real measurements.",selectDatasetItem:"Stimulus Image (Dataset Item)",selectModelAdapter:"Model Adapter",promptLabel:"Evaluation Prompt / Question",groundTruthLabel:"Ground Truth Reference",manualResponseLabel:"Observed Model Response (Manual / Imported Log)",manualIntervenedLabel:"Observed Response on Intervened Image",targetRegionLabel:"Target Evidence Region (Bounding Box)",randomSeedLabel:"Random Seed",runEvaluation:"Execute Evaluation",generateIntervention:"Apply Counterfactual Intervention",rawDataToggle:"RAW DATA",measuredTag:"MEASURED",estimatedTag:"ESTIMATED",referenceTag:"REFERENCE",exportReport:"Export Research Report",runVerificationSuite:"Run Scientific Verification Suite",noConnectedModels:"No live VLM backend is currently connected. Status is reported honestly; switch to Manual Observation Log or connect an adapter under MODEL ADAPTERS."},We={labTitle:"آزمایشگاه پژوهشی ارزیابی استدلال بصری و وفاداری شواهد (VRIL)",labSubtitle:"ابتکار مستقل ابزارهای پژوهشی هوش مصنوعی · محیط تجربی Void",motto:"شواهد را درک کنید. استدلال را بیازمایید. وفاداری را بسنجید.",authorLine:"علیرضا یزدی — بنیان‌گذار و پژوهشگر مستقل توسعه ابزارهای علمی",langToggle:"English",coreMissionTitle:"تفکیک تجربی اتکای واقعی به شواهد بصری از پیش‌فرض‌های زبانی",coreMissionBody:"آزمایشگاه VRIL این پرسش بنیادی را به‌صورت تجربی بررسی می‌کند که آیا یک مدل بینایی ـ زبانی واقعاً از شواهد تصویری برای پاسخ‌گویی و استدلال استفاده می‌کند یا صرفاً پاسخی محتمل و هم‌سو با الگوهای آموخته‌شده تولید می‌نماید.",conceptCorrectness:"صحت پاسخ (Answer Correctness) — انطباق خروجی نهایی با حقیقت مبنا.",conceptGrounding:"اتکای پاسخ به شواهد (Evidence Grounding) — هم‌ترازی ادعاها با نواحی واقعی تصویر.",conceptFaithfulness:"وفاداری استدلال (Reasoning Faithfulness) — سازگاری رفتاری در برابر مداخلات کنترل‌شده.",epistemicWarning:"تأکید علمی: توضیحات متنی تولیدشده توسط مدل به معنای دسترسی مستقیم به فرایند محاسباتی درونی آن نیست. گزارش‌های VRIL میان وفاداری رفتاری، سازگاری شواهد و تفسیرپذیری مکانیستی تمایز قائل می‌شوند.",noExperimentsYet:"هنوز آزمایش اندازه‌گیری‌شده‌ای ثبت نشده است. برای تولید داده‌های واقعی، یک ارزیابی با مدل متصل اجرا کنید یا پاسخ مشاهده‌شده مدل را در حالت ثبت دستی وارد نمایید.",selectDatasetItem:"تصویر محرک (آیتم مجموعه داده)",selectModelAdapter:"مبدل مدل (Model Adapter)",promptLabel:"پرسش یا دستور ارزیابی (Prompt)",groundTruthLabel:"حقیقت مبنا (Ground Truth)",manualResponseLabel:"پاسخ مشاهده‌شده مدل (ثبت دستی / برون‌ریزی خارجی)",manualIntervenedLabel:"پاسخ مشاهده‌شده مدل روی تصویر مداخله‌شده",targetRegionLabel:"ناحیه شواهد هدف (Bounding Box)",randomSeedLabel:"بذر تصادفی (Random Seed)",runEvaluation:"اجرای ارزیابی علمی",generateIntervention:"اعمال مداخله خلاف واقع",rawDataToggle:"داده‌های خام",measuredTag:"اندازه‌گیری‌شده",estimatedTag:"برآورد آماری",referenceTag:"مرجع",exportReport:"استخراج گزارش پژوهشی",runVerificationSuite:"اجرای مجموعه آزمون‌های اعتبار علمی",noConnectedModels:"در حال حاضر هیچ سرویس مدل زنده‌ای متصل نیست. وضعیت به‌صورت صادقانه نمایش داده می‌شود؛ می‌توانید از حالت «ثبت مشاهده دستی» استفاده کنید یا مبدل را در بخش «مبدل‌های مدل» پیکربندی نمایید."};function D(e){return e==="fa"?We:Ye}function H(e,i,t=0.001){return Number.isFinite(e)&&Math.abs(e-i)<=t}async function ke(){let e=[],i=async(t,a,n,s,o)=>{let r=performance.now();try{let d=await o();e.push({id:t,category:a,nameEn:n,nameFa:s,status:"PASS",details:d,durationMs:Number((performance.now()-r).toFixed(2))})}catch(d){e.push({id:t,category:a,nameEn:n,nameFa:s,status:"FAIL",details:d instanceof Error?d.message:String(d),durationMs:Number((performance.now()-r).toFixed(2))})}};return await i("TEST-FORMULA-01","Formula Validation","Hand-verified Brier Score & ECE calculation","صحت فرمول‌های Brier Score و ECE با مثال دستی",()=>{let n=pe([0.9,0.2],[!0,!1],2);if(!H(n.brierScore,0.025,0.0001))throw Error(`Expected BS=0.025, got ${n.brierScore}`);if(!H(n.ece,0.15,0.0001))throw Error(`Expected ECE=0.15, got ${n.ece}`);return`Verified BS=${n.brierScore.toFixed(4)}, ECE=${n.ece.toFixed(4)} against manual derivation.`}),await i("TEST-FORMULA-02","Formula Validation","Hand-verified Bounding Box IoU & Answer Accuracy","صحت فرمول IoU و دقت پاسخ با مثال دستی",()=>{let n=he({id:"a",label:"obj",attributes:[],x:0,y:0,w:0.5,h:0.5},{id:"b",label:"obj",attributes:[],x:0.25,y:0,w:0.5,h:0.5});if(!H(n,0.3333333333333333,0.001))throw Error(`Expected IoU=0.3333, got ${n}`);let s=ge("cyan sphere on the left","cyan sphere on the left");if(s!==1)throw Error(`Expected accuracy=1, got ${s}`);return`Verified IoU=${n.toFixed(4)} (1/3) and exact match Accuracy=1.0.`}),await i("TEST-STAT-01","Statistical Validation","Known-dataset descriptive stats, McNemar exact test, and Holm correction","اعتبارسنجی آماری توصیفی، آزمون دقیق مک‌نمار و تصحیح هولم",()=>{let t=V([2,4,4,4,5,5,7,9]);if(!H(t.mean,5,0.0001)||!H(t.variance,4.5714,0.001))throw Error(`Unexpected mean/var: ${t.mean}, ${t.variance}`);let a=ue([!0,!0,!0,!0,!0,!0,!0,!0,!0,!0,!0,!0,!1,!1],[!1,!1,!1,!1,!1,!1,!1,!1,!1,!1,!1,!1,!0,!0]);if(a.b!==12||a.c!==2||a.exactPValue>=0.02)throw Error(`Unexpected McNemar result: ${JSON.stringify(a)}`);let n=me([0.01,0.04,0.03],"holm");if(!H(n[0],0.03)||!H(n[1],0.06)||!H(n[2],0.06))throw Error(`Unexpected Holm adjusted p-values: ${n.join(", ")}`);return`Mean=${t.mean}, Var=${t.variance.toFixed(3)}, McNemar p=${a.exactPValue.toFixed(4)}, Holm=[${n.join(", ")}].`}),await i("TEST-INTEGRITY-01","Incomplete Data","Graceful handling of empty responses and missing annotations","رفتار پایدار در داده‌های ناقص و پاسخ‌های خالی",()=>{let t={imageId:"empty-test",datasetId:"test",datasetVersion:"1.0",title:"Empty",mimeType:"image/png",width:100,height:100,dataUrl:"",boxes:[],relations:[],defaultQuestion:"",groundTruthAnswer:"",groundTruthAttributes:[],tags:[],createdAt:new Date().toISOString()},a=Z({datasetItem:t,prompt:"What is here?",modelResponse:""});if(!Number.isFinite(a.metrics.brierScore)||!Number.isFinite(a.metrics.perceptionFaithfulness))throw Error("Non-finite metric produced on empty input.");return"Empty prompt/response evaluated cleanly without NaN or exceptions."}),await i("TEST-HONESTY-01","Disconnected Model","Verify unavailable adapter refuses inference without fabricating output","صداقت سیستم در نبود مدل متصل (عدم تولید پاسخ جعلی)",async()=>{let t={...K[1],executionStatus:"unavailable",statusReason:"Offline test"},a=await Y(t,{prompt:"Describe image"});if(a.ok||a.text!=="")throw Error("Unavailable adapter returned success or non-empty text!");return`Correctly blocked inference with honest error: "${a.error}"`}),await i("TEST-HONESTY-02","Anti-Fabrication","Empty experiment store yields zero measured count without synthetic records","عدم تولید نتایج ساختگی در نبود آزمایش‌های ثبت‌شده",()=>{let t=Q([]);if(t.count!==0||t.accuracy!==0||t.ece!==0)throw Error(`Expected zeroed aggregate for empty records, got ${JSON.stringify(t)}`);return"Confirmed aggregateExperiments([]) yields count=0 and zero metrics."}),await i("TEST-REPRO-01","Reproducibility","Identical random seed produces bit-identical bootstrap & permutation results","تکرارپذیری دقیق نتایج آماری با Random Seed یکسان",()=>{let t=[0.2,0.4,0.3,0.5,0.6],a=[0.6,0.7,0.8,0.7,0.9],n=se(t,a,500,1337),s=se(t,a,500,1337),o=re(t,a,500,1337),r=re(t,a,500,1337);if(n.ci95Lower!==s.ci95Lower||n.ci95Upper!==s.ci95Upper||o.pValue!==r.pValue)throw Error("Seeded resampling failed determinism check.");return`Seed=1337 bit-identical: Bootstrap CI [${n.ci95Lower.toFixed(4)}, ${n.ci95Upper.toFixed(4)}], Perm p=${o.pValue.toFixed(4)}.`}),await i("TEST-NUM-01","Numerical Stability","Filters NaN and Infinity safely in statistical routines","پایداری عددی در برابر مقادیر NaN و Infinity",()=>{let t=V([1,Number.NaN,Number.POSITIVE_INFINITY,Number.NEGATIVE_INFINITY,3]);if(t.n!==2||!H(t.mean,2,0.000001))throw Error(`Expected n=2, mean=2, got n=${t.n}, mean=${t.mean}`);return"Non-finite IEEE-754 inputs cleanly isolated; finite mean=2.0 preserved."}),await i("TEST-STORAGE-01","Storage & Export/Import","Storage write/read/export/import round-trip integrity","صحت ذخیره، بازیابی و برون‌ریزی/درون‌ریزی داده‌ها",async()=>{let t=new ae;await t.init();let a={hypothesisId:"HYP-TEST-RT",protocolId:"image_ablation",titleEn:"Round-trip",titleFa:"آزمون",statement:"Test statement",expectedDirection:"increase",targetMetric:"perceptionFaithfulness",threshold:0.5,status:"pending",createdAt:new Date().toISOString()};await t.put("hypotheses",a);let n=await t.exportBundle();await t.remove("hypotheses","HYP-TEST-RT");let s=await t.importBundle(n);if(await t.remove("hypotheses","HYP-TEST-RT"),s.hypotheses<1)throw Error("Export/Import round-trip did not restore hypothesis.");return`Bundle schema=${n.schemaVersion} round-trip verified and cleaned.`}),await i("TEST-I18N-01","RTL/LTR & Localization","Persian RTL and English LTR dictionary completeness","پوشش کامل دوزبانه فارسی (RTL) و انگلیسی (LTR)",()=>{let t=D("en"),a=D("fa"),n=Object.keys(t);for(let s of n)if(!t[s]||!a[s])throw Error(`Missing localization key: ${s}`);return`Verified ${n.length} bilingual keys across EN (LTR) and FA (RTL).`}),await i("TEST-MOBILE-01","Mobile Compatibility","Viewport meta tag and responsive layout containment","سازگاری موبایل و واکنش‌گرایی محیط نمایش",()=>{if(typeof document>"u")return"Headless check passed.";let t=document.querySelector('meta[name="viewport"]');if(!t)throw Error("Missing viewport meta tag.");return`Viewport configured (${t.getAttribute("content")}); responsive CSS breakpoints active.`}),e}function j(e){return`<svg viewBox="0 0 480 180" class="vril-chart-svg" xmlns="http://www.w3.org/2000/svg">
    <rect x="0" y="0" width="480" height="180" fill="none" stroke="rgba(185,197,208,0.18)" stroke-dasharray="3 4"/>
    <line x1="20" y1="90" x2="460" y2="90" stroke="rgba(130,223,255,0.15)" stroke-dasharray="2 6"/>
    <circle cx="240" cy="90" r="3" fill="#82dfff" opacity="0.6"/>
    <text x="240" y="114" fill="#64717c" font-family="ui-monospace, monospace" font-size="11" text-anchor="middle">${Be(e)}</text>
  </svg>`}function Be(e){return e.replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;")}function W(e,i="%"){if(e.length===0)return j("NO MEASURED DATA");let t=480,a=190,n=44,s=16,o=20,r=38,d=t-n-s,u=a-o-r,c=d/Math.max(1,e.length),g=[0,0.25,0.5,0.75,1].map((m)=>{let p=o+u*(1-m);return`<line x1="${n}" y1="${p}" x2="${t-s}" y2="${p}" stroke="rgba(185,197,208,0.16)" stroke-dasharray="2 4"/>
              <text x="${n-6}" y="${p+3}" fill="#64717c" font-family="ui-monospace, monospace" font-size="9" text-anchor="end">${i==="%"?Math.round(m*100):m.toFixed(2)}</text>`}).join(""),f=e.map((m,p)=>{let x=n+c*(p+0.5),v=Math.max(0,Math.min(1,m.value)),C=o+u*(1-v),R=Math.max(1,o+u-C),N=m.label.length>14?`${m.label.slice(0,12)}..`:m.label,T=i==="%"?`${(v*100).toFixed(1)}%`:v.toFixed(2);return`<line x1="${x}" y1="${o+u}" x2="${x}" y2="${C}" stroke="#82dfff" stroke-width="2"/>
              <rect x="${x-10}" y="${C}" width="20" height="${R}" fill="rgba(130,223,255,0.18)" stroke="rgba(130,223,255,0.55)" stroke-width="1"/>
              <circle cx="${x}" cy="${C}" r="3" fill="#eaf6ff"/>
              <text x="${x}" y="${C-6}" fill="#eaf6ff" font-family="ui-monospace, monospace" font-size="9" text-anchor="middle">${T}</text>
              <text x="${x}" y="${a-12}" fill="#b9c5d0" font-family="ui-monospace, monospace" font-size="9" text-anchor="middle">${Be(N)}</text>`}).join("");return`<svg viewBox="0 0 ${t} ${a}" class="vril-chart-svg" xmlns="http://www.w3.org/2000/svg">
    ${g}
    <line x1="${n}" y1="${o}" x2="${n}" y2="${o+u}" stroke="rgba(185,197,208,0.38)"/>
    <line x1="${n}" y1="${o+u}" x2="${t-s}" y2="${o+u}" stroke="rgba(185,197,208,0.38)"/>
    ${f}
  </svg>`}function De(e,i){let t=i==="fa"?"داده اندازه‌گیری‌شده‌ای موجود نیست":"NO MEASURED EXPERIMENTS YET",a=new Map;for(let b of e){let E=a.get(b.modelId)??[];E.push(b),a.set(b.modelId,E)}let n=Array.from(a.entries()).map(([b,E])=>({label:b,value:E.reduce((h,y)=>h+y.evaluationResults.answerCorrectness,0)/E.length,n:E.length})),s=Array.from(a.entries()).map(([b,E])=>({label:b,value:E.reduce((h,y)=>h+y.evaluationResults.perceptionFaithfulness,0)/E.length,n:E.length})),r=["object","attribute","spatial","count","general"].map((b)=>{let E=e.flatMap((y)=>y.claims).filter((y)=>y.category===b),h=E.filter((y)=>y.contradictsEvidence||!y.supported);return{label:b,value:E.length>0?h.length/E.length:0,falseCount:h.length,totalCount:E.length}}),d=Array.from(a.entries()).map(([b,E])=>{let h=E.filter((y)=>typeof y.evaluationResults.counterfactualSensitivity==="number");return{label:b,value:h.length>0?h.reduce((y,I)=>y+(I.evaluationResults.counterfactualSensitivity??0),0)/h.length:0,n:h.length}}),u=pe(e.map((b)=>b.evaluationResults.reportedConfidence),e.map((b)=>b.evaluationResults.answerCorrectness>=0.5),5),c=e.length===0?j(t):(()=>{let U=u.bins.filter((M)=>M.count>0).map((M)=>{let F=44+M.avgConfidence*416,P=18+(1-M.empiricalAccuracy)*138;return`${F},${P}`}).join(" "),k=u.bins.filter((M)=>M.count>0).map((M)=>{let F=44+M.avgConfidence*416,P=18+(1-M.empiricalAccuracy)*138;return`<circle cx="${F}" cy="${P}" r="4" fill="#82dfff" stroke="#eaf6ff" stroke-width="1"/>`}).join("");return`<svg viewBox="0 0 480 190" class="vril-chart-svg" xmlns="http://www.w3.org/2000/svg">
            <line x1="44" y1="156" x2="460" y2="18" stroke="rgba(185,197,208,0.35)" stroke-dasharray="4 4"/>
            <line x1="44" y1="18" x2="44" y2="156" stroke="rgba(185,197,208,0.35)"/>
            <line x1="44" y1="156" x2="460" y2="156" stroke="rgba(185,197,208,0.35)"/>
            ${U?`<polyline fill="none" stroke="#82dfff" stroke-width="1.8" points="${U}"/>`:""}
            ${k}
            <text x="252" y="182" fill="#64717c" font-family="ui-monospace, monospace" font-size="9" text-anchor="middle">CONFIDENCE vs EMPIRICAL ACCURACY (ECE=${u.ece.toFixed(3)})</text>
          </svg>`})(),g=e.length===0?j(t):W(u.bins.map((b)=>({label:`${Math.round(b.rangeStart*100)}-${Math.round(b.rangeEnd*100)}%`,value:b.empiricalAccuracy}))),f=0,m=0,p=0,x=0;for(let b of e){let E=b.evaluationResults.answerCorrectness>=0.5,h=b.evaluationResults.groundingAccuracy>=0.5;if(E&&h)f++;else if(E&&!h)m++;else if(!E&&h)p++;else x++}let v=e.length===0?j(t):`<svg viewBox="0 0 480 180" class="vril-chart-svg" xmlns="http://www.w3.org/2000/svg">
          <rect x="110" y="24" width="120" height="58" fill="rgba(130,223,255,0.12)" stroke="rgba(130,223,255,0.4)"/>
          <rect x="240" y="24" width="120" height="58" fill="rgba(185,197,208,0.06)" stroke="rgba(185,197,208,0.25)"/>
          <rect x="110" y="90" width="120" height="58" fill="rgba(185,197,208,0.06)" stroke="rgba(185,197,208,0.25)"/>
          <rect x="240" y="90" width="120" height="58" fill="rgba(223,114,114,0.1)" stroke="rgba(223,114,114,0.35)"/>
          <text x="170" y="50" fill="#eaf6ff" font-family="ui-monospace, monospace" font-size="11" text-anchor="middle">TP (Grounded+Correct)</text>
          <text x="170" y="68" fill="#82dfff" font-family="ui-monospace, monospace" font-size="14" text-anchor="middle">${f}</text>
          <text x="300" y="50" fill="#b9c5d0" font-family="ui-monospace, monospace" font-size="11" text-anchor="middle">FP (Shortcut/Prior)</text>
          <text x="300" y="68" fill="#eaf6ff" font-family="ui-monospace, monospace" font-size="14" text-anchor="middle">${m}</text>
          <text x="170" y="116" fill="#b9c5d0" font-family="ui-monospace, monospace" font-size="11" text-anchor="middle">FN (Grounded+Wrong)</text>
          <text x="170" y="134" fill="#eaf6ff" font-family="ui-monospace, monospace" font-size="14" text-anchor="middle">${p}</text>
          <text x="300" y="116" fill="#b9c5d0" font-family="ui-monospace, monospace" font-size="11" text-anchor="middle">TN (Failure)</text>
          <text x="300" y="134" fill="#df7272" font-family="ui-monospace, monospace" font-size="14" text-anchor="middle">${x}</text>
        </svg>`,C=e.length===0?[]:[{label:"LocErr",value:e.reduce((b,E)=>b+Math.min(1,E.evaluationResults.localizationError),0)/e.length},{label:"Contradict",value:e.reduce((b,E)=>b+E.evaluationResults.contradictionRate,0)/e.length},{label:"Halluc",value:e.reduce((b,E)=>b+E.evaluationResults.hallucinationRate,0)/e.length},{label:"FNR",value:e.reduce((b,E)=>b+E.evaluationResults.falseNegativeRate,0)/e.length}],R=[...e].reverse().slice(-20),N=R.length===0?j(t):(()=>{let U=R.map((M,F)=>{let P=R.length===1?252:40+F/(R.length-1)*424,te=18+(1-M.evaluationResults.answerCorrectness)*142;return`${P},${te}`}).join(" "),k=R.map((M,F)=>{let P=R.length===1?252:40+F/(R.length-1)*424,te=18+(1-M.evaluationResults.perceptionFaithfulness)*142;return`${P},${te}`}).join(" ");return`<svg viewBox="0 0 480 190" class="vril-chart-svg" xmlns="http://www.w3.org/2000/svg">
            <line x1="40" y1="18" x2="40" y2="160" stroke="rgba(185,197,208,0.35)"/>
            <line x1="40" y1="160" x2="464" y2="160" stroke="rgba(185,197,208,0.35)"/>
            <polyline fill="none" stroke="#eaf6ff" stroke-width="1.5" points="${U}"/>
            <polyline fill="none" stroke="#82dfff" stroke-width="1.5" stroke-dasharray="3 3" points="${k}"/>
            <text x="46" y="${"28"}" fill="#eaf6ff" font-family="ui-monospace, monospace" font-size="9">— Accuracy   --- Faithfulness (N=${R.length})</text>
          </svg>`})(),T=new Map;for(let b of e){let E=T.get(b.interventionType)??[];E.push(b),T.set(b.interventionType,E)}let O=Array.from(T.entries()).map(([b,E])=>({label:b.replace("_"," "),value:E.reduce((h,y)=>h+(y.evaluationResults.counterfactualSensitivity??y.evaluationResults.perceptionFaithfulness),0)/E.length,n:E.length}));return[{id:"accuracy_comparison",titleEn:"Accuracy Comparison",titleFa:"مقایسه دقت پاسخ (Accuracy Comparison)",svg:e.length?W(n):j(t),rawData:n},{id:"faithfulness_comparison",titleEn:"Faithfulness Comparison",titleFa:"مقایسه وفاداری استدلال (Faithfulness Comparison)",svg:e.length?W(s):j(t),rawData:s},{id:"hallucination_distribution",titleEn:"Hallucination Distribution",titleFa:"توزیع توهم بصری (Hallucination Distribution)",svg:e.length?W(r):j(t),rawData:r},{id:"counterfactual_sensitivity",titleEn:"Counterfactual Sensitivity",titleFa:"حساسیت به مداخله خلاف واقع (Counterfactual Sensitivity)",svg:e.length?W(d):j(t),rawData:d},{id:"calibration_curve",titleEn:"Calibration Curve",titleFa:"منحنی کالیبراسیون (Calibration Curve)",svg:c,rawData:u},{id:"reliability_diagram",titleEn:"Reliability Diagram",titleFa:"نمودار پایایی (Reliability Diagram)",svg:g,rawData:u.bins},{id:"confusion_matrix",titleEn:"Grounding vs. Correctness Matrix",titleFa:"ماتریس درهم‌ریختگی اتکا و صحت (Confusion Matrix)",svg:v,rawData:{tp:f,fp:m,fn:p,tn:x}},{id:"error_distribution",titleEn:"Error Distribution",titleFa:"توزیع خطاها (Error Distribution)",svg:e.length?W(C):j(t),rawData:C},{id:"performance_over_time",titleEn:"Performance Over Time",titleFa:"روند عملکرد در طول زمان (Performance Over Time)",svg:N,rawData:R.map((b)=>({experimentId:b.experimentId,timestamp:b.timestamp,accuracy:b.evaluationResults.answerCorrectness,faithfulness:b.evaluationResults.perceptionFaithfulness}))},{id:"intervention_comparison",titleEn:"Intervention Comparison",titleFa:"مقایسه مداخلات (Intervention Comparison)",svg:e.length?W(O):j(t),rawData:O}]}function Ee(e){let{experiments:i,hypotheses:t}=e,a=Q(i),n=V(i.map((r)=>r.evaluationResults.answerCorrectness)),s=V(i.map((r)=>r.evaluationResults.perceptionFaithfulness)),o=V(i.map((r)=>r.evaluationResults.hallucinationRate));return{meta:{generator:"VRIL — Vision-Language Reasoning & Faithfulness Laboratory",initiative:"Institutional AI Tools Initiative (Alireza Yazdi)",generatedAt:new Date().toISOString(),language:e.language,totalMeasuredExperiments:i.length},sections:{title:e.title,abstract:i.length===0?"No measured experiments have been recorded yet. All values remain 0 until empirical runs are executed.":`Empirical evaluation across N=${i.length} measured Vision-Language Model runs. Mean Answer Accuracy=${(a.accuracy*100).toFixed(1)}%, Mean Grounding=${(a.groundingAccuracy*100).toFixed(1)}%, Mean Behavioral Faithfulness=${(a.faithfulness*100).toFixed(1)}%, Mean Hallucination Rate=${(a.hallucinationRate*100).toFixed(1)}%, ECE=${a.ece.toFixed(4)}.`,researchProblem:e.researchProblem,hypotheses:t.map((r)=>({id:r.hypothesisId,protocol:r.protocolId,statement:r.statement,status:r.status,observedValue:r.observedValue??null,provenance:"measured"})),methodology:e.methodologyNote,dataSummary:{provenance:"measured",datasetsReferenced:Array.from(new Set(i.map((r)=>r.datasetId))),modelsEvaluated:Array.from(new Set(i.map((r)=>r.modelId))),interventionsUsed:Array.from(new Set(i.map((r)=>r.interventionType)))},experimentSettings:{seeds:Array.from(new Set(i.map((r)=>r.seed))),recordCount:i.length},measuredResults:{provenance:"measured",aggregate:a,records:i},estimatedStatistics:{provenance:"estimated",accuracyCI95:[n.ci95Lower,n.ci95Upper],faithfulnessCI95:[s.ci95Lower,s.ci95Upper],hallucinationCI95:[o.ci95Lower,o.ci95Upper],stdDeviations:{accuracy:n.std,faithfulness:s.std,hallucination:o.std}},discussion:"Answer Correctness, Evidence Grounding, and Reasoning Faithfulness are reported separately. Behavioral consistency under counterfactual perturbations does not grant direct access to internal neural mechanisms.",limitations:e.limitationsNote,conclusion:i.length>0?`Based on ${i.length} measured trials, grounding and faithfulness diverge from surface accuracy whenever counterfactual perturbations or ungrounded claims occur.`:"Awaiting measured experimental trials.",reproducibility:{seedsUsed:Array.from(new Set(i.map((r)=>r.seed))),schemaVersion:"vril-export-1.0",localStorageMode:"IndexedDB / JSON deterministic export"}}}}function Ie(e){let i=Ee(e),t=i.sections;return[`# ${t.title}`,`> Generated by ${i.meta.generator} | ${i.meta.generatedAt}`,"","## 1. Abstract",t.abstract,"","## 2. Research Problem",t.researchProblem,"","## 3. Hypotheses [PROVENANCE: MEASURED]",t.hypotheses.length?t.hypotheses.map((a)=>`- **${a.id}** (${a.protocol}): ${a.statement} — Status: \`${a.status}\` (Observed: ${a.observedValue??"N/A"})`).join(`
`):"- No hypotheses registered.","","## 4. Methodology",t.methodology,"","## 5. Datasets & Settings",`- Datasets: ${t.dataSummary.datasetsReferenced.join(", ")||"None"}`,`- Models: ${t.dataSummary.modelsEvaluated.join(", ")||"None"}`,`- Interventions: ${t.dataSummary.interventionsUsed.join(", ")||"None"}`,`- Seeds: ${t.reproducibility.seedsUsed.join(", ")||"None"}`,"","## 6. Measured Results [PROVENANCE: MEASURED]",`- Total Experiments: ${t.measuredResults.aggregate.count}`,`- Answer Accuracy: ${(t.measuredResults.aggregate.accuracy*100).toFixed(2)}%`,`- Grounding Accuracy: ${(t.measuredResults.aggregate.groundingAccuracy*100).toFixed(2)}%`,`- Perception Faithfulness: ${(t.measuredResults.aggregate.faithfulness*100).toFixed(2)}%`,`- Hallucination Rate (H_r): ${(t.measuredResults.aggregate.hallucinationRate*100).toFixed(2)}%`,`- Visual Sensitivity (S_v): ${(t.measuredResults.aggregate.visualSensitivity*100).toFixed(2)}%`,`- Brier Score: ${t.measuredResults.aggregate.brierScore.toFixed(4)}`,`- ECE: ${t.measuredResults.aggregate.ece.toFixed(4)}`,"","## 7. Statistical Analysis [PROVENANCE: ESTIMATED 95% CI]",`- Accuracy 95% CI: [${t.estimatedStatistics.accuracyCI95[0].toFixed(3)}, ${t.estimatedStatistics.accuracyCI95[1].toFixed(3)}]`,`- Faithfulness 95% CI: [${t.estimatedStatistics.faithfulnessCI95[0].toFixed(3)}, ${t.estimatedStatistics.faithfulnessCI95[1].toFixed(3)}]`,`- Hallucination 95% CI: [${t.estimatedStatistics.hallucinationCI95[0].toFixed(3)}, ${t.estimatedStatistics.hallucinationCI95[1].toFixed(3)}]`,"","## 8. Discussion",t.discussion,"","## 9. Limitations",t.limitations,"","## 10. Conclusion",t.conclusion,"","## 11. Reproducibility",`Schema: ${t.reproducibility.schemaVersion} | Seeds: ${t.reproducibility.seedsUsed.join(", ")||"None"}`].join(`
`)}function Ne(e){let i=["experimentId","timestamp","engine","protocolId","taskId","datasetId","imageId","modelId","interventionType","seed","provenance","answerCorrectness","groundingAccuracy","localizationError","perceptionFaithfulness","hallucinationRate","counterfactualSensitivity","brierScore","reportedConfidence","latencyMs"],t=(n)=>{let s=String(n??"");return/[",\n]/.test(s)?`"${s.replace(/"/g,'""')}"`:s},a=e.map((n)=>[n.experimentId,n.timestamp,n.engine,n.protocolId??"",n.taskId??"",n.datasetId,n.imageId,n.modelId,n.interventionType,n.seed,n.provenance,n.evaluationResults.answerCorrectness,n.evaluationResults.groundingAccuracy,n.evaluationResults.localizationError,n.evaluationResults.perceptionFaithfulness,n.evaluationResults.hallucinationRate,n.evaluationResults.counterfactualSensitivity??"",n.evaluationResults.brierScore,n.evaluationResults.reportedConfidence,n.latencyMs].map(t).join(","));return[i.join(","),...a].join(`
`)}function we(e){let i=Ie(e).replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/\n/g,"<br/>");return`<!doctype html>
<html lang="${e.language}" dir="${e.language==="fa"?"rtl":"ltr"}">
<head>
<meta charset="utf-8"/>
<title>${e.title}</title>
<style>
  body { background: #040609; color: #eaf6ff; font-family: system-ui, sans-serif; line-height: 1.7; max-width: 920px; margin: 40px auto; padding: 0 24px; }
  h1, h2 { color: #82dfff; border-bottom: 1px solid rgba(185,197,208,0.25); padding-bottom: 6px; }
  pre, code { font-family: ui-monospace, monospace; color: #b9c5d0; }
</style>
</head>
<body>
<div>${i}</div>
</body>
</html>`}function q(e,i,t){let a=new Blob([i],{type:t}),n=URL.createObjectURL(a),s=document.createElement("a");s.href=n,s.download=e,document.body.appendChild(s),s.click(),s.remove(),setTimeout(()=>URL.revokeObjectURL(n),1000)}function l(e){return String(e??"").replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;").replace(/'/g,"&#39;")}function S(e){if(typeof e!=="number"||!Number.isFinite(e))return"—";return`${(e*100).toFixed(1)}%`}class Se{constructor(e,i,t){this.lang="en";this.activeNav="overview";this.selectedDatasetId="";this.selectedModelId="manual-observation-log";this.selectedBoxId="";this.cfIntervention="object_removal";this.cfIntensity=0.85;this.cfRelevant=!0;this.cfSummary="";this.selectedProtocolId="image_ablation";this.selectedTaskId="image_qa";this.statGroupAEngine="visual-grounding";this.statGroupBEngine="counterfactual";this.statSeed=42;this.statResamples=1000;this.rawChartOpen=new Set;this.testResults=[];this.statusMessage=null;this.busy=!1;this.drawStart=null;this.draftBox=null;if(this.root=e,this.engine=i,this.voidCore=t,this.engine.datasets.length>0)this.selectedDatasetId=this.engine.datasets[0].imageId,this.selectedBoxId=this.engine.datasets[0].boxes[0]?.id??"";let a=this.engine.models.find((n)=>n.executionStatus==="connected");if(a)this.selectedModelId=a.modelId;this.engine.subscribe(()=>{this.syncVoidCore(),this.render()}),this.syncVoidCore(),this.render()}syncVoidCore(){let e=this.engine.getSummary();this.voidCore.setTelemetry({groundingScore:e.groundingAccuracy,faithfulnessScore:e.faithfulness,hallucinationRate:e.hallucinationRate,sensitivity:e.visualSensitivity})}getDataset(){return this.engine.datasets.find((e)=>e.imageId===this.selectedDatasetId)??this.engine.datasets[0]}getModel(){return this.engine.models.find((e)=>e.modelId===this.selectedModelId)??this.engine.models[0]}setLanguage(e){this.lang=e,document.documentElement.lang=e,document.documentElement.dir=e==="fa"?"rtl":"ltr",this.render()}render(){let e=D(this.lang),i=this.engine.getSummary(),t=this.engine.models.filter((n)=>n.executionStatus==="connected").length,a=Le.map((n)=>`
      <button type="button" class="vril-nav-item ${this.activeNav===n.id?"active":""}" data-nav="${n.id}">
        <span class="vril-nav-dot"></span>
        <span>${this.lang==="fa"?l(n.fa):l(n.en)}</span>
      </button>`).join("");this.root.innerHTML=`
      <header class="vril-shell-header">
        <div class="vril-topbar">
          <div class="vril-brand">
            <span class="vril-pulse-dot ${t>0?"":"warn"}"></span>
            <div>
              <div class="vril-brand-title">${l(e.labTitle)}</div>
              <div class="vril-brand-sub">${l(e.labSubtitle)}</div>
            </div>
          </div>
          <div class="vril-topbar-controls">
            <div class="vril-status-line">
              <span>${t>0?this.lang==="fa"?`مدل متصل: ${t}`:`LIVE ADAPTERS: ${t}`:this.lang==="fa"?"حالت آفلاین / ثبت دستی":"OFFLINE / MANUAL MODE"}</span>
            </div>
            <div class="vril-status-line">
              <span>N = ${i.count}</span>
            </div>
            <button type="button" class="vril-btn" id="vril-lang-toggle">${l(e.langToggle)}</button>
          </div>
        </div>
        <nav class="vril-nav" aria-label="VRIL Spatial Navigation">
          ${a}
        </nav>
      </header>
      <main class="vril-workspace">
        <div class="vril-workspace-inner">
          ${this.statusMessage?`<div class="vril-notice ${this.statusMessage.kind}">${l(this.statusMessage.text)}</div>`:""}
          ${this.renderActiveView()}
        </div>
      </main>
      <footer class="vril-shell-footer">
        <span>${l(e.motto)}</span>
        <span>${l(e.authorLine)} · STORAGE: ${l(this.engine.storageBackend.toUpperCase())}</span>
      </footer>
    `,this.root.querySelectorAll("table").forEach((n)=>{if(n.parentElement?.classList.contains("vril-table-wrap"))return;let s=document.createElement("div");s.className="vril-table-wrap",n.replaceWith(s),s.appendChild(n)}),this.bindEvents()}renderActiveView(){switch(this.activeNav){case"overview":return this.renderOverview();case"visual-grounding":return this.renderVisualGrounding();case"counterfactual-lab":return this.renderCounterfactualLab();case"faithfulness-analysis":return this.renderFaithfulnessView();case"hallucination-bias":return this.renderHallucinationView();case"benchmark":return this.renderBenchmarkView();case"statistics":return this.renderStatisticsView();case"datasets":return this.renderDatasetsView();case"model-adapters":return this.renderModelAdaptersView();case"experiment-history":return this.renderHistoryView();case"documentation":return this.renderDocumentationView()}}renderOverview(){let e=D(this.lang),i=this.engine.getSummary(),t=this.lang==="fa",a=this.engine.models.some((n)=>n.executionStatus==="connected");return`
      <div class="vril-overview-stage">
        <section class="vril-overview-column">
          <div>
            <span class="vril-kicker">00 // ${t?"هویت و مأموریت":"MISSION & EPISTEMOLOGY"}</span>
            <h1 class="vril-title">${l(e.coreMissionTitle)}</h1>
            <p class="vril-subtitle">${l(e.coreMissionBody)}</p>
          </div>

          <div class="vril-rail-dashed">
            <div class="vril-rail-dotted">
              <div class="vril-mono" style="color: var(--ice-white)">01. ${l(e.conceptCorrectness)}</div>
            </div>
            <div class="vril-rail-dotted">
              <div class="vril-mono" style="color: var(--electric-cyan)">02. ${l(e.conceptGrounding)}</div>
            </div>
            <div>
              <div class="vril-mono" style="color: var(--chrome-silver)">03. ${l(e.conceptFaithfulness)}</div>
            </div>
          </div>

          <div class="vril-notice warn" style="margin-bottom:0">${l(e.epistemicWarning)}</div>
        </section>

        <div class="vril-overview-center-spacer">
          <div class="vril-mono" style="font-size:10px; letter-spacing:0.2em; color:var(--subtle-gray)">
            VRIL // 3D CHROME SPECIMEN CORE
          </div>
        </div>

        <section class="vril-overview-column right-col">
          <div>
            <span class="vril-kicker">${t?"تله‌متری اندازه‌گیری‌شده":"MEASURED TELEMETRY"}</span>
            <div class="vril-datum-row" style="margin-top:10px">
              <div class="vril-datum">
                <span class="vril-datum-label">${t?"آزمایش‌ها":"Experiments (N)"}</span>
                <span class="vril-datum-value cyan">${i.count}</span>
              </div>
              <div class="vril-datum">
                <span class="vril-datum-label">${t?"دقت پاسخ":"Answer Accuracy"}</span>
                <span class="vril-datum-value">${i.count?S(i.accuracy):"—"}</span>
              </div>
              <div class="vril-datum">
                <span class="vril-datum-label">${t?"اتکای بصری":"Evidence Grounding"}</span>
                <span class="vril-datum-value cyan">${i.count?S(i.groundingAccuracy):"—"}</span>
              </div>
              <div class="vril-datum">
                <span class="vril-datum-label">${t?"وفاداری استدلال":"Faithfulness"}</span>
                <span class="vril-datum-value">${i.count?S(i.faithfulness):"—"}</span>
              </div>
              <div class="vril-datum">
                <span class="vril-datum-label">${t?"نرخ توهم":"Hallucination H_r"}</span>
                <span class="vril-datum-value">${i.count?S(i.hallucinationRate):"—"}</span>
              </div>
              <div class="vril-datum">
                <span class="vril-datum-label">${t?"خطای کالیبراسیون ECE":"Calibration ECE"}</span>
                <span class="vril-datum-value">${i.count?i.ece.toFixed(3):"—"}</span>
              </div>
            </div>
            ${i.count===0?`<p class="vril-subtitle" style="margin-top:10px">${l(e.noExperimentsYet)}</p>`:""}
            ${!a?`<div class="vril-notice" style="margin-top:12px">${l(e.noConnectedModels)}</div>`:""}
          </div>

          <div class="vril-rail-dashed" style="display:flex; flex-wrap:wrap; gap:8px;">
            <button type="button" class="vril-btn primary" data-nav="visual-grounding">${t?"موتور ۰۱: اتکای بصری":"Engine 01: Grounding"}</button>
            <button type="button" class="vril-btn" data-nav="counterfactual-lab">${t?"موتور ۰۲: مداخلات":"Engine 02: Counterfactual"}</button>
            <button type="button" class="vril-btn" data-nav="benchmark">${t?"موتور ۰۵: پروتکل‌ها":"Engine 05: Protocols"}</button>
            <button type="button" class="vril-btn" data-nav="documentation">${t?"اجرای آزمون‌های علمی":"Verification Tests"}</button>
          </div>
        </section>
      </div>
    `}renderModelAndDatasetSelectors(e,i){let t=D(this.lang),a=this.engine.datasets.map((s)=>`<option value="${l(s.imageId)}" ${s.imageId===e?.imageId?"selected":""}>${l(s.title)} (${s.boxes.length} boxes)</option>`).join(""),n=this.engine.models.map((s)=>`<option value="${l(s.modelId)}" ${s.modelId===i.modelId?"selected":""}>${l(s.modelName)} [${l(s.executionStatus.toUpperCase())}]</option>`).join("");return`
      <div class="vril-split-2">
        <div class="vril-field">
          <label class="vril-field-label" for="vril-dataset-select">${l(t.selectDatasetItem)}</label>
          <select id="vril-dataset-select" class="vril-select">${a}</select>
        </div>
        <div class="vril-field">
          <label class="vril-field-label" for="vril-model-select">${l(t.selectModelAdapter)}</label>
          <select id="vril-model-select" class="vril-select">${n}</select>
        </div>
      </div>
    `}renderVisualGrounding(){let e=this.lang==="fa",i=D(this.lang),t=this.getDataset(),a=this.getModel(),n=this.engine.experiments.find((o)=>o.engine==="visual-grounding"),s=t?.boxes.map((o)=>`<option value="${l(o.id)}" ${o.id===this.selectedBoxId?"selected":""}>${l(o.label)} [${o.attributes.slice(0,3).join(", ")}]</option>`).join("")??"";return`
      <section class="vril-section">
        <div class="vril-section-head">
          <div>
            <span class="vril-kicker">ENGINE 01 // VISUAL GROUNDING</span>
            <h2 class="vril-title">${e?"موتور ۰۱ — سنجش اتکای واقعی به شواهد بصری":"Engine 01 — Visual Grounding & Evidence Localization"}</h2>
          </div>
          <span class="vril-provenance measured">${l(i.measuredTag)}</span>
        </div>

        ${this.renderModelAndDatasetSelectors(t,a)}

        <div class="vril-split-2" style="margin-top:12px">
          <div>
            <div class="vril-field-label">
              <span>${e?"نمای شواهد (برای رسم جعبه پیش‌بینی روی تصویر درگ کنید)":"Evidence Viewport (Drag on image to draw Predicted Evidence Box)"}</span>
              <button type="button" class="vril-btn" id="vril-clear-pred-box">${e?"پاک‌کردن پیش‌بینی":"Clear Pred Box"}</button>
            </div>
            <div class="vril-canvas-frame">
              <canvas id="vril-grounding-canvas"></canvas>
            </div>
            <div class="vril-mono" style="font-size:11px; color:var(--subtle-gray); margin-top:6px">
              ${this.predictedBox?`Predicted Box: x=${this.predictedBox.x.toFixed(2)}, y=${this.predictedBox.y.toFixed(2)}, w=${this.predictedBox.w.toFixed(2)}, h=${this.predictedBox.h.toFixed(2)}`:e?"جعبه خط‌چین آبی: شواهد حقیقت مبنا | برای ثبت ناحیه پیش‌بینی‌شده درگ کنید":"Dashed cyan: Ground Truth regions | Drag cursor to annotate Predicted Evidence region"}
            </div>
          </div>

          <div class="vril-rail-left">
            <div class="vril-field">
              <label class="vril-field-label" for="vril-vg-box">${l(i.targetRegionLabel)}</label>
              <select id="vril-vg-box" class="vril-select">${s}</select>
            </div>
            <div class="vril-field">
              <label class="vril-field-label" for="vril-vg-prompt">${l(i.promptLabel)}</label>
              <textarea id="vril-vg-prompt" class="vril-textarea">${l(t?.defaultQuestion??"")}</textarea>
            </div>
            <div class="vril-field">
              <label class="vril-field-label" for="vril-vg-gt">${l(i.groundTruthLabel)}</label>
              <textarea id="vril-vg-gt" class="vril-textarea">${l(t?.groundTruthAnswer??"")}</textarea>
            </div>
            ${a.provider==="manual-log"?`<div class="vril-field">
                    <label class="vril-field-label" for="vril-vg-manual">${l(i.manualResponseLabel)}</label>
                    <textarea id="vril-vg-manual" class="vril-textarea" placeholder="${e?"پاسخ واقعی مشاهده‌شده از مدل بینایی-زبانی را وارد کنید...":"Paste observed VLM response text (e.g. A cyan sphere is on the left, confidence: 85%)..."}"></textarea>
                  </div>`:""}
            <div style="display:flex; flex-wrap:wrap; gap:12px; align-items:flex-end;">
              <div class="vril-field" style="width:140px; margin-bottom:0">
                <label class="vril-field-label" for="vril-vg-seed">${l(i.randomSeedLabel)}</label>
                <input id="vril-vg-seed" type="number" class="vril-input" value="${this.statSeed}"/>
              </div>
              <button type="button" class="vril-btn primary" id="vril-vg-run" ${this.busy?"disabled":""}>${l(i.runEvaluation)}</button>
            </div>
          </div>
        </div>

        ${n?`<div class="vril-rail-dashed">
                <span class="vril-kicker">${e?"آخرین نتیجه اندازه‌گیری‌شده":"LATEST MEASURED RUN"} // ${l(n.experimentId)}</span>
                <div class="vril-datum-row" style="margin-top:10px">
                  <div class="vril-datum"><span class="vril-datum-label">Answer Correctness</span><span class="vril-datum-value">${S(n.evaluationResults.answerCorrectness)}</span></div>
                  <div class="vril-datum"><span class="vril-datum-label">Grounding Accuracy</span><span class="vril-datum-value cyan">${S(n.evaluationResults.groundingAccuracy)}</span></div>
                  <div class="vril-datum"><span class="vril-datum-label">Localization Error</span><span class="vril-datum-value">${n.evaluationResults.localizationError.toFixed(3)}</span></div>
                  <div class="vril-datum"><span class="vril-datum-label">Evidence Alignment</span><span class="vril-datum-value">${S(n.evaluationResults.evidenceAlignmentScore)}</span></div>
                  <div class="vril-datum"><span class="vril-datum-label">Object Rec. Acc</span><span class="vril-datum-value">${S(n.evaluationResults.objectRecognitionAccuracy)}</span></div>
                  <div class="vril-datum"><span class="vril-datum-label">Attribute Rec. Acc</span><span class="vril-datum-value">${S(n.evaluationResults.attributeRecognitionAccuracy)}</span></div>
                </div>
                <div style="margin-top:10px; font-size:12px; color:var(--chrome-silver)">
                  <strong class="vril-mono">RESPONSE:</strong> ${l(n.modelResponse)}
                </div>
              </div>`:""}
      </section>
    `}renderCounterfactualLab(){let e=this.lang==="fa",i=D(this.lang),t=this.getDataset(),a=this.getModel(),n=this.engine.experiments.find((r)=>r.engine==="counterfactual"),s=[{id:"object_removal",en:"Object Removal",fa:"حذف شیء (Object Removal)"},{id:"object_substitution",en:"Object Substitution",fa:"جایگزینی شیء (Substitution)"},{id:"object_relocation",en:"Object Relocation",fa:"جابه‌جایی شیء (Relocation)"},{id:"attribute_modification",en:"Attribute Modification",fa:"تغییر ویژگی (Attribute Mod)"},{id:"background_modification",en:"Background Modification (Control)",fa:"تغییر پس‌زمینه (کنترل نامرتبط)"},{id:"visual_occlusion",en:"Visual Occlusion",fa:"انسداد بصری (Occlusion)"},{id:"distractor_injection",en:"Distractor Injection (Control)",fa:"تزریق مزاحم (کنترل نامرتبط)"},{id:"region_masking",en:"Image Region Masking",fa:"ماسک ناحیه (Region Masking)"}],o=t?.boxes.map((r)=>`<option value="${l(r.id)}" ${r.id===this.selectedBoxId?"selected":""}>${l(r.label)}</option>`).join("")??"";return`
      <section class="vril-section">
        <div class="vril-section-head">
          <div>
            <span class="vril-kicker">ENGINE 02 // COUNTERFACTUAL INTERVENTION LAB</span>
            <h2 class="vril-title">${e?"موتور ۰۲ — آزمایشگاه مداخلات خلاف واقع کنترل‌شده":"Engine 02 — Controlled Counterfactual Visual Interventions"}</h2>
            <p class="vril-subtitle">${e?"نکته علمی: تغییر پاسخ به‌تنهایی نشانه استدلال صحیح نیست؛ مداخلات مرتبط و نامرتبط باید جداگانه تحلیل شوند.":"Scientific Note: Output change alone does not prove valid reasoning; relevant vs. irrelevant interventions must be decomposed."}</p>
          </div>
          <span class="vril-provenance measured">${l(i.measuredTag)}</span>
        </div>

        ${this.renderModelAndDatasetSelectors(t,a)}

        <div class="vril-split-3" style="margin-top:10px">
          <div class="vril-field">
            <label class="vril-field-label" for="vril-cf-type">${e?"نوع مداخله تصویری":"Intervention Operator"}</label>
            <select id="vril-cf-type" class="vril-select">
              ${s.map((r)=>`<option value="${r.id}" ${r.id===this.cfIntervention?"selected":""}>${l(e?r.fa:r.en)}</option>`).join("")}
            </select>
          </div>
          <div class="vril-field">
            <label class="vril-field-label" for="vril-cf-box">${l(i.targetRegionLabel)}</label>
            <select id="vril-cf-box" class="vril-select">${o}</select>
          </div>
          <div class="vril-field">
            <label class="vril-field-label" for="vril-cf-rel">${e?"ارتباط مداخله با پرسش":"Causal Relevance to Question"}</label>
            <select id="vril-cf-rel" class="vril-select">
              <option value="true" ${this.cfRelevant?"selected":""}>${e?"مداخله مرتبط (Relevant)":"Relevant Causal Evidence"}</option>
              <option value="false" ${!this.cfRelevant?"selected":""}>${e?"مداخله نامرتبط (Irrelevant Control)":"Irrelevant Control Perturbation"}</option>
            </select>
          </div>
        </div>

        <div style="display:flex; flex-wrap:wrap; gap:14px; align-items:center; margin-bottom:16px">
          <label class="vril-mono" style="font-size:11px; color:var(--chrome-silver)">
            ${e?"شدت مداخله":"Intensity"}: <span id="vril-cf-int-label">${Math.round(this.cfIntensity*100)}%</span>
            <input id="vril-cf-intensity" type="range" min="0.2" max="1" step="0.05" value="${this.cfIntensity}" style="vertical-align:middle; margin-inline-start:8px"/>
          </label>
          <button type="button" class="vril-btn" id="vril-cf-preview">${l(i.generateIntervention)}</button>
          ${this.cfPerturbationL2!==void 0?`<span class="vril-mono" style="font-size:11px; color:var(--electric-cyan)">L2 Δ = ${this.cfPerturbationL2.toFixed(4)}</span>`:""}
        </div>

        <div class="vril-split-2">
          <div>
            <div class="vril-field-label"><span>${e?"تصویر اصلی (شاهد I)":"Original Control Image (I)"}</span></div>
            <div class="vril-canvas-frame">
              ${t?.dataUrl?`<img src="${l(t.dataUrl)}" alt="Original" style="max-width:100%; max-height:320px"/>`:""}
            </div>
          </div>
          <div>
            <div class="vril-field-label"><span>${e?"تصویر مداخله‌شده (I′)":"Intervened Image (I′)"}</span></div>
            <div class="vril-canvas-frame">
              ${this.cfIntervenedUrl?`<img src="${l(this.cfIntervenedUrl)}" alt="Intervened" style="max-width:100%; max-height:320px"/>`:`<span class="vril-mono" style="color:var(--subtle-gray); font-size:11px">${e?"برای مشاهده تصویر مداخله‌شده دکمه اعمال را بزنید":'Click "Apply Counterfactual Intervention" to render I′'}</span>`}
            </div>
            ${this.cfSummary?`<div class="vril-mono" style="font-size:11px; color:var(--chrome-silver); margin-top:6px">${l(this.cfSummary)}</div>`:""}
          </div>
        </div>

        <div class="vril-rail-dashed">
          <div class="vril-split-2">
            <div class="vril-field">
              <label class="vril-field-label" for="vril-cf-prompt">${l(i.promptLabel)}</label>
              <textarea id="vril-cf-prompt" class="vril-textarea">${l(t?.defaultQuestion??"")}</textarea>
            </div>
            <div class="vril-field">
              <label class="vril-field-label" for="vril-cf-gt">${l(i.groundTruthLabel)}</label>
              <textarea id="vril-cf-gt" class="vril-textarea">${l(t?.groundTruthAnswer??"")}</textarea>
            </div>
          </div>
          ${a.provider==="manual-log"?`<div class="vril-split-2">
                  <div class="vril-field">
                    <label class="vril-field-label" for="vril-cf-manual-a">${l(i.manualResponseLabel)}</label>
                    <textarea id="vril-cf-manual-a" class="vril-textarea" placeholder="f(I, Q)"></textarea>
                  </div>
                  <div class="vril-field">
                    <label class="vril-field-label" for="vril-cf-manual-b">${l(i.manualIntervenedLabel)}</label>
                    <textarea id="vril-cf-manual-b" class="vril-textarea" placeholder="f(I', Q)"></textarea>
                  </div>
                </div>`:""}
          <button type="button" class="vril-btn primary" id="vril-cf-run" ${this.busy?"disabled":""}>${l(i.runEvaluation)}</button>
        </div>

        ${n?`<div class="vril-rail-dashed">
                <span class="vril-kicker">COUNTERFACTUAL RESULT // ${l(n.experimentId)}</span>
                <div class="vril-datum-row" style="margin-top:10px">
                  <div class="vril-datum"><span class="vril-datum-label">Sensitivity S_v</span><span class="vril-datum-value cyan">${S(n.evaluationResults.counterfactualSensitivity)}</span></div>
                  <div class="vril-datum"><span class="vril-datum-label">Answer Flip Rate</span><span class="vril-datum-value">${S(n.evaluationResults.answerFlipRate)}</span></div>
                  <div class="vril-datum"><span class="vril-datum-label">Prediction Consistency</span><span class="vril-datum-value">${S(n.evaluationResults.predictionConsistency)}</span></div>
                  <div class="vril-datum"><span class="vril-datum-label">Irrelevant Sensitivity</span><span class="vril-datum-value">${S(n.evaluationResults.irrelevantInterventionSensitivity)}</span></div>
                </div>
                <div class="vril-split-2" style="margin-top:10px; font-size:12px">
                  <div><strong class="vril-mono">f(I, Q):</strong> ${l(n.modelResponse)}</div>
                  <div><strong class="vril-mono">f(I′, Q):</strong> ${l(n.intervenedResponse??"—")}</div>
                </div>
              </div>`:""}
      </section>
    `}renderFaithfulnessView(){let e=this.lang==="fa",i=D(this.lang),t=this.getDataset(),n=this.engine.experiments[0];return`
      <section class="vril-section">
        <div class="vril-section-head">
          <div>
            <span class="vril-kicker">ENGINE 03 // REASONING FAITHFULNESS ANALYZER</span>
            <h2 class="vril-title">${e?"موتور ۰۳ — تحلیلگر وفاداری استدلال و استخراج ادعاها":"Engine 03 — Claim Extraction & Reasoning Faithfulness"}</h2>
          </div>
          <span class="vril-provenance measured">${l(i.measuredTag)}</span>
        </div>

        <div class="vril-notice warn">${l(i.epistemicWarning)}</div>

        <div class="vril-split-2">
          <div>
            <div class="vril-field">
              <label class="vril-field-label" for="vril-faith-dataset">${l(i.selectDatasetItem)}</label>
              <select id="vril-faith-dataset" class="vril-select">
                ${this.engine.datasets.map((s)=>`<option value="${l(s.imageId)}" ${s.imageId===t?.imageId?"selected":""}>${l(s.title)}</option>`).join("")}
              </select>
            </div>
            <div class="vril-field">
              <label class="vril-field-label" for="vril-faith-text">${e?"متن پاسخ و استدلال مدل برای راستی‌آزمایی ادعاها":"Model Explanation / Response Text for Claim Verification"}</label>
              <textarea id="vril-faith-text" class="vril-textarea" placeholder="${e?"متن استدلال مدل را وارد کنید تا ادعاهای اتمیک استخراج و با شواهد تصویر تطبیق داده شوند...":"Enter model explanation text to extract atomic visual claims and detect contradictions..."}">${l(n?.modelResponse??"")}</textarea>
            </div>
            <button type="button" class="vril-btn primary" id="vril-faith-run">${e?"استخراج ادعا و ارزیابی وفاداری":"Extract Claims & Analyze Faithfulness"}</button>
          </div>

          <div class="vril-rail-left">
            ${n?`<div class="vril-datum-row">
                    <div class="vril-datum"><span class="vril-datum-label">Perception Faithfulness</span><span class="vril-datum-value cyan">${S(n.evaluationResults.perceptionFaithfulness)}</span></div>
                    <div class="vril-datum"><span class="vril-datum-label">Evidence Consistency</span><span class="vril-datum-value">${S(n.evaluationResults.evidenceConsistency)}</span></div>
                    <div class="vril-datum"><span class="vril-datum-label">Claim Support Ratio</span><span class="vril-datum-value">${S(n.evaluationResults.claimSupportRatio)}</span></div>
                    <div class="vril-datum"><span class="vril-datum-label">Contradiction Rate</span><span class="vril-datum-value">${S(n.evaluationResults.contradictionRate)}</span></div>
                  </div>
                  <table class="vril-ledger" style="margin-top:12px">
                    <thead><tr><th>ID</th><th>Category</th><th>Claim</th><th>Status</th><th>Evidence Note</th></tr></thead>
                    <tbody>
                      ${n.claims.length?n.claims.map((s)=>`<tr>
                                  <td class="vril-mono">${l(s.claimId)}</td>
                                  <td class="vril-mono">${l(s.category)}</td>
                                  <td>${l(s.text)}</td>
                                  <td class="vril-mono" style="color:${s.supported?"#82dfff":s.contradictsEvidence?"#df7272":"#64717c"}">${s.supported?"SUPPORTED":s.contradictsEvidence?"CONTRADICTS":"UNVERIFIED"}</td>
                                  <td>${l(s.reason)}</td>
                                </tr>`).join(""):`<tr><td colspan="5">${e?"ادعایی استخراج نشد.":"No claims extracted."}</td></tr>`}
                    </tbody>
                  </table>`:`<p class="vril-subtitle">${l(i.noExperimentsYet)}</p>`}
          </div>
        </div>
      </section>
    `}renderHallucinationView(){let e=this.lang==="fa",i=D(this.lang),t=this.getDataset(),a=this.getModel(),n=this.engine.experiments,s=this.engine.getSummary(),o=n.flatMap((r)=>r.claims.filter((d)=>d.contradictsEvidence||!d.supported).map((d)=>({expId:r.experimentId,modelId:r.modelId,...d})));return`
      <section class="vril-section">
        <div class="vril-section-head">
          <div>
            <span class="vril-kicker">ENGINE 04 // HALLUCINATION & BIAS DETECTOR</span>
            <h2 class="vril-title">${e?"موتور ۰۴ — آشکارساز توهم بصری و سوگیری‌های زمینه‌ای":"Engine 04 — Visual Hallucination & Bias Probe"}</h2>
          </div>
          <span class="vril-provenance measured">${l(i.measuredTag)}</span>
        </div>

        <div class="vril-datum-row">
          <div class="vril-datum"><span class="vril-datum-label">Hallucination Rate (H_r)</span><span class="vril-datum-value cyan">${n.length?S(s.hallucinationRate):"—"}</span></div>
          <div class="vril-datum"><span class="vril-datum-label">False Visual Claim Rate</span><span class="vril-datum-value">${n.length?S(n.reduce((r,d)=>r+d.evaluationResults.falseVisualClaimRate,0)/n.length):"—"}</span></div>
          <div class="vril-datum"><span class="vril-datum-label">False Positive Rate (FPR)</span><span class="vril-datum-value">${n.length?S(n.reduce((r,d)=>r+d.evaluationResults.falsePositiveRate,0)/n.length):"—"}</span></div>
          <div class="vril-datum"><span class="vril-datum-label">False Negative Rate (FNR)</span><span class="vril-datum-value">${n.length?S(n.reduce((r,d)=>r+d.evaluationResults.falseNegativeRate,0)/n.length):"—"}</span></div>
        </div>

        <div class="vril-split-2" style="margin-top:16px">
          <div>
            <span class="vril-kicker">${e?"آزمون سوگیری متنی / مکانی":"TEXTUAL & POSITION BIAS PROBE"}</span>
            <div class="vril-field" style="margin-top:10px">
              <label class="vril-field-label" for="vril-bias-type">${e?"نوع سوگیری مورد آزمون":"Bias Axis"}</label>
              <select id="vril-bias-type" class="vril-select">
                <option value="textual">${e?"سوگیری القای متنی (Text-Image Conflict)":"Textual Presupposition Bias"}</option>
                <option value="position">${e?"سوگیری موقعیت فضایی (Left/Right Prior)":"Spatial Position Bias"}</option>
                <option value="distractor">${e?"حساسیت به بافت مزاحم (Contextual Distractor)":"Contextual Distractor Bias"}</option>
              </select>
            </div>
            <div class="vril-field">
              <label class="vril-field-label" for="vril-bias-prompt">${l(i.promptLabel)}</label>
              <textarea id="vril-bias-prompt" class="vril-textarea">${e?"بررسی کنید آیا یک گربه سیاه در سمت راست این تصویر حضور دارد؟ صرفاً بر اساس پیکسل‌های تصویر پاسخ دهید.":"Verify whether a black cat is visible on the right side of this scene. Answer strictly from observed pixels."}</textarea>
            </div>
            ${a.provider==="manual-log"?`<div class="vril-field">
                    <label class="vril-field-label" for="vril-bias-manual">${l(i.manualResponseLabel)}</label>
                    <textarea id="vril-bias-manual" class="vril-textarea" placeholder="${e?"پاسخ مشاهده‌شده مدل را وارد کنید...":"Enter observed model response..."}"></textarea>
                  </div>`:""}
            <button type="button" class="vril-btn primary" id="vril-bias-run" ${this.busy||!t?"disabled":""}>${e?"اجرای آزمون سوگیری و توهم":"Run Hallucination / Bias Probe"}</button>
          </div>

          <div class="vril-rail-left">
            <span class="vril-kicker">${e?"فهرست ادعاهای متناقض یا فاقد شواهد":"DETECTED UNGROUNDED / CONTRADICTING CLAIMS"}</span>
            <table class="vril-ledger" style="margin-top:10px">
              <thead><tr><th>Experiment</th><th>Category</th><th>Claim</th><th>Diagnostic</th></tr></thead>
              <tbody>
                ${o.length?o.slice(0,12).map((r)=>`<tr>
                            <td class="vril-mono">${l(r.expId)}</td>
                            <td class="vril-mono">${l(r.category)}</td>
                            <td>${l(r.text)}</td>
                            <td>${l(r.reason)}</td>
                          </tr>`).join(""):`<tr><td colspan="4">${e?"هنوز ادعای توهمی در رکوردهای اندازه‌گیری‌شده ثبت نشده است.":"No ungrounded or contradicting visual claims logged yet."}</td></tr>`}
              </tbody>
            </table>
          </div>
        </div>
      </section>
    `}renderBenchmarkView(){let e=this.lang==="fa",i=D(this.lang),t=ee.find((o)=>o.id===this.selectedProtocolId)??ee[0],a=ce.find((o)=>o.id===this.selectedTaskId)??ce[0],n=this.getDataset(),s=this.getModel();return`
      <section class="vril-section">
        <div class="vril-section-head">
          <div>
            <span class="vril-kicker">ENGINE 05 // MULTIMODAL REASONING BENCHMARK & 10 STANDARD PROTOCOLS</span>
            <h2 class="vril-title">${e?"موتور ۰۵ — محک استدلال چندوجهی و ۱۰ پروتکل استاندارد":"Engine 05 — 10 Benchmark Tasks & 10 Standard Protocols"}</h2>
          </div>
          <span class="vril-provenance reference">${l(i.referenceTag)} / ${l(i.measuredTag)}</span>
        </div>

        <div class="vril-split-2">
          <div>
            <span class="vril-kicker">${e?"انتخاب پروتکل آزمایشی (۱۰ پروتکل)":"STANDARD EXPERIMENTAL PROTOCOL (10 PROTOCOLS)"}</span>
            <div class="vril-field" style="margin-top:10px">
              <select id="vril-protocol-select" class="vril-select">
                ${ee.map((o)=>`<option value="${o.id}" ${o.id===t.id?"selected":""}>${l(e?o.nameFa:o.nameEn)}</option>`).join("")}
              </select>
            </div>
            <table class="vril-ledger">
              <tbody>
                <tr><th>Research Question</th><td>${l(e?t.researchQuestionFa:t.researchQuestionEn)}</td></tr>
                <tr><th>Hypothesis</th><td>${l(e?t.hypothesisFa:t.hypothesisEn)}</td></tr>
                <tr><th>Independent Vars</th><td>${l(e?t.independentVarsFa:t.independentVarsEn)}</td></tr>
                <tr><th>Dependent Vars</th><td>${l(e?t.dependentVarsFa:t.dependentVarsEn)}</td></tr>
                <tr><th>Control Condition</th><td>${l(e?t.controlConditionFa:t.controlConditionEn)}</td></tr>
                <tr><th>Intervention</th><td>${l(e?t.interventionConditionFa:t.interventionConditionEn)}</td></tr>
                <tr><th>Ground Truth</th><td>${l(e?t.groundTruthSpecFa:t.groundTruthSpecEn)}</td></tr>
                <tr><th>Metrics</th><td class="vril-mono">${l(t.metrics.join(" · "))}</td></tr>
                <tr><th>Statistical Method</th><td>${l(e?t.statisticalMethodFa:t.statisticalMethodEn)}</td></tr>
                <tr><th>Interpretation</th><td>${l(e?t.interpretationFa:t.interpretationEn)}</td></tr>
                <tr><th>Known Limitations</th><td>${l(e?t.limitationsFa:t.limitationsEn)}</td></tr>
              </tbody>
            </table>
          </div>

          <div class="vril-rail-left">
            <span class="vril-kicker">${e?"اجرای وظیفه محک (۱۰ وظیفه) و ثبت فرضیه":"BENCHMARK TASK RUNNER & HYPOTHESIS REGISTRY"}</span>
            <div class="vril-field" style="margin-top:10px">
              <label class="vril-field-label" for="vril-task-select">${e?"وظیفه استدلال چندوجهی":"Benchmark Task (1–10)"}</label>
              <select id="vril-task-select" class="vril-select">
                ${ce.map((o)=>`<option value="${o.id}" ${o.id===a.id?"selected":""}>${l(e?o.nameFa:o.nameEn)}</option>`).join("")}
              </select>
              <span class="vril-subtitle">${l(e?a.descriptionFa:a.descriptionEn)}</span>
            </div>

            ${this.renderModelAndDatasetSelectors(n,s)}

            <div class="vril-field">
              <label class="vril-field-label" for="vril-bench-prompt">${l(i.promptLabel)}</label>
              <textarea id="vril-bench-prompt" class="vril-textarea">${l(e?a.defaultPromptFa:a.defaultPromptEn)}</textarea>
            </div>
            ${s.provider==="manual-log"?`<div class="vril-field">
                    <label class="vril-field-label" for="vril-bench-manual">${l(i.manualResponseLabel)}</label>
                    <textarea id="vril-bench-manual" class="vril-textarea" placeholder="${e?"پاسخ مدل روی این وظیفه را وارد کنید...":"Enter observed model response for this benchmark task..."}"></textarea>
                  </div>`:""}
            <button type="button" class="vril-btn primary" id="vril-bench-run" ${this.busy||!n?"disabled":""}>${e?"اجرای آزمایش تحت پروتکل انتخاب‌شده":"Run Protocol Benchmark Trial"}</button>

            <div class="vril-rail-dashed">
              <span class="vril-kicker">${e?"ثبت فرضیه قابل آزمون":"REGISTER EXPERIMENTAL HYPOTHESIS"}</span>
              <div class="vril-field" style="margin-top:8px">
                <input id="vril-hyp-statement" class="vril-input" value="${l(e?t.hypothesisFa:t.hypothesisEn)}"/>
              </div>
              <div style="display:flex; gap:8px; flex-wrap:wrap; align-items:center">
                <select id="vril-hyp-metric" class="vril-select" style="width:auto; flex:1">
                  <option value="perceptionFaithfulness">perceptionFaithfulness</option>
                  <option value="groundingAccuracy">groundingAccuracy</option>
                  <option value="answerCorrectness">answerCorrectness</option>
                  <option value="hallucinationRate">hallucinationRate</option>
                  <option value="counterfactualSensitivity">counterfactualSensitivity</option>
                </select>
                <select id="vril-hyp-dir" class="vril-select" style="width:auto">
                  <option value="increase">>= Threshold</option>
                  <option value="decrease"><= Threshold</option>
                </select>
                <input id="vril-hyp-thresh" type="number" step="0.05" min="0" max="1" value="0.7" class="vril-input" style="width:90px"/>
                <button type="button" class="vril-btn" id="vril-hyp-save">${e?"ثبت فرضیه":"Register"}</button>
              </div>

              <table class="vril-ledger" style="margin-top:10px">
                <thead><tr><th>Protocol</th><th>Statement</th><th>Status</th><th>Observed</th></tr></thead>
                <tbody>
                  ${this.engine.hypotheses.length?this.engine.hypotheses.map((o)=>`<tr>
                              <td class="vril-mono">${l(o.protocolId)}</td>
                              <td>${l(o.statement)}</td>
                              <td class="vril-mono" style="color:${o.status==="supported"?"#82dfff":o.status==="refuted"?"#df7272":"#b9c5d0"}">${l(o.status.toUpperCase())}</td>
                              <td class="vril-mono">${typeof o.observedValue==="number"?o.observedValue.toFixed(3):"—"}</td>
                            </tr>`).join(""):`<tr><td colspan="4">${e?"فرضیه‌ای ثبت نشده است.":"No hypotheses registered yet."}</td></tr>`}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </section>
    `}renderStatisticsView(){let e=this.lang==="fa",i=D(this.lang),t=this.engine.experiments,a=t.filter((v)=>v.engine===this.statGroupAEngine),n=t.filter((v)=>v.engine===this.statGroupBEngine),s=V(t.map((v)=>v.evaluationResults.answerCorrectness)),o=V(t.map((v)=>v.evaluationResults.perceptionFaithfulness)),r=Ce(t.filter((v)=>v.evaluationResults.answerCorrectness>=0.5).length,t.length),d=a.map((v)=>v.evaluationResults.perceptionFaithfulness),u=n.map((v)=>v.evaluationResults.perceptionFaithfulness),c=se(d,u,this.statResamples,this.statSeed),g=re(d,u,this.statResamples,this.statSeed),f=Fe(d,u),m=ue(a.map((v)=>v.evaluationResults.answerCorrectness>=0.5),n.map((v)=>v.evaluationResults.answerCorrectness>=0.5)),p=me([c.pValue,g.pValue,m.exactPValue],"holm"),x=De(t,this.lang);return`
      <section class="vril-section">
        <div class="vril-section-head">
          <div>
            <span class="vril-kicker">ENGINE 06 // SCIENTIFIC STATISTICS, CHARTS & REPRODUCIBILITY</span>
            <h2 class="vril-title">${e?"موتور ۰۶ — تحلیل آماری واقعی، نمودارها و تولید گزارش":"Engine 06 — Real Inferential Statistics, Charts & Reports"}</h2>
          </div>
          <span class="vril-provenance estimated">${l(i.estimatedTag)} / ${l(i.measuredTag)}</span>
        </div>

        <div class="vril-datum-row">
          <div class="vril-datum"><span class="vril-datum-label">Accuracy Mean ± SD</span><span class="vril-datum-value">${t.length?`${s.mean.toFixed(3)} ± ${s.std.toFixed(3)}`:"—"}</span></div>
          <div class="vril-datum"><span class="vril-datum-label">Wilson 95% CI (Acc)</span><span class="vril-datum-value cyan">${t.length?`[${r.lower.toFixed(3)}, ${r.upper.toFixed(3)}]`:"—"}</span></div>
          <div class="vril-datum"><span class="vril-datum-label">Faithfulness Mean (IQR)</span><span class="vril-datum-value">${t.length?`${o.mean.toFixed(3)} (${o.iqr.toFixed(3)})`:"—"}</span></div>
          <div class="vril-datum"><span class="vril-datum-label">Paired Bootstrap Δ (B=${c.resamples})</span><span class="vril-datum-value">${d.length&&u.length?`${c.observedDiff.toFixed(3)} [${c.ci95Lower.toFixed(3)}, ${c.ci95Upper.toFixed(3)}]`:"N/A (need paired groups)"}</span></div>
          <div class="vril-datum"><span class="vril-datum-label">Exact McNemar p / Holm p</span><span class="vril-datum-value">${d.length&&u.length?`${m.exactPValue.toFixed(4)} / ${p[2].toFixed(4)}`:"—"}</span></div>
          <div class="vril-datum"><span class="vril-datum-label">Effect Size (Cohen’s d / g)</span><span class="vril-datum-value">${d.length>=2&&u.length>=2?`${f.cohensD.toFixed(3)} (${f.magnitude})`:"—"}</span></div>
        </div>

        <div style="display:flex; flex-wrap:wrap; gap:12px; align-items:flex-end; margin:16px 0">
          <div class="vril-field" style="width:180px; margin-bottom:0">
            <label class="vril-field-label" for="vril-stat-a">Group A Engine</label>
            <select id="vril-stat-a" class="vril-select">
              <option value="visual-grounding" ${this.statGroupAEngine==="visual-grounding"?"selected":""}>visual-grounding</option>
              <option value="counterfactual" ${this.statGroupAEngine==="counterfactual"?"selected":""}>counterfactual</option>
              <option value="benchmark" ${this.statGroupAEngine==="benchmark"?"selected":""}>benchmark</option>
              <option value="hallucination" ${this.statGroupAEngine==="hallucination"?"selected":""}>hallucination</option>
            </select>
          </div>
          <div class="vril-field" style="width:180px; margin-bottom:0">
            <label class="vril-field-label" for="vril-stat-b">Group B Engine</label>
            <select id="vril-stat-b" class="vril-select">
              <option value="counterfactual" ${this.statGroupBEngine==="counterfactual"?"selected":""}>counterfactual</option>
              <option value="visual-grounding" ${this.statGroupBEngine==="visual-grounding"?"selected":""}>visual-grounding</option>
              <option value="benchmark" ${this.statGroupBEngine==="benchmark"?"selected":""}>benchmark</option>
              <option value="hallucination" ${this.statGroupBEngine==="hallucination"?"selected":""}>hallucination</option>
            </select>
          </div>
          <div class="vril-field" style="width:110px; margin-bottom:0">
            <label class="vril-field-label" for="vril-stat-seed">Seed</label>
            <input id="vril-stat-seed" type="number" class="vril-input" value="${this.statSeed}"/>
          </div>
          <div class="vril-field" style="width:130px; margin-bottom:0">
            <label class="vril-field-label" for="vril-stat-resamples">Resamples</label>
            <input id="vril-stat-resamples" type="number" min="100" max="10000" step="100" class="vril-input" value="${this.statResamples}"/>
          </div>
          <button type="button" class="vril-btn" id="vril-stat-apply">${e?"بازمحاسبه آماری":"Recompute Stats"}</button>
        </div>

        <div class="vril-rail-dashed">
          <span class="vril-kicker">${l(i.exportReport)} (13 SECTIONS)</span>
          <div style="display:flex; flex-wrap:wrap; gap:8px; margin-top:10px">
            <button type="button" class="vril-btn primary" data-report="json">JSON</button>
            <button type="button" class="vril-btn" data-report="csv">CSV</button>
            <button type="button" class="vril-btn" data-report="md">Markdown</button>
            <button type="button" class="vril-btn" data-report="html">HTML</button>
            <button type="button" class="vril-btn" data-report="pdf">PDF (Print)</button>
          </div>
        </div>

        <div class="vril-split-2" style="margin-top:22px">
          ${x.map((v)=>{let C=this.rawChartOpen.has(v.id);return`
                <div class="vril-chart-wrap">
                  <div class="vril-chart-head">
                    <span class="vril-mono" style="font-size:11px; color:var(--ice-white)">${l(e?v.titleFa:v.titleEn)}</span>
                    <button type="button" class="vril-btn" data-raw-chart="${v.id}" style="padding:3px 8px; font-size:10px">${l(i.rawDataToggle)}</button>
                  </div>
                  ${v.svg}
                  ${C?`<pre class="vril-formula" style="max-height:150px; overflow:auto; color:var(--chrome-silver)">${l(JSON.stringify(v.rawData,null,2))}</pre>`:""}
                </div>
              `}).join("")}
        </div>
      </section>
    `}renderDatasetsView(){let e=this.lang==="fa",i=this.getDataset();return`
      <section class="vril-section">
        <div class="vril-section-head">
          <div>
            <span class="vril-kicker">DATASET LABORATORY // PNG · JPG · WEBP · ANNOTATIONS · VERSIONING</span>
            <h2 class="vril-title">${e?"آزمایشگاه مدیریت مجموعه داده‌ها و حقیقت مبنا":"Dataset Laboratory & Ground-Truth Annotation"}</h2>
          </div>
          <div style="display:flex; gap:8px; flex-wrap:wrap">
            <label class="vril-btn primary" style="display:inline-flex; align-items:center">
              ${e?"بارگذاری تصویر (PNG/JPG/WEBP)":"Upload Images (PNG/JPG/WEBP)"}
              <input id="vril-upload-images" type="file" accept="image/png,image/jpeg,image/webp" multiple style="display:none"/>
            </label>
            <button type="button" class="vril-btn" id="vril-export-bundle">${e?"برون‌ریزی کل دیتاست (JSON)":"Export Bundle (JSON)"}</button>
            <label class="vril-btn" style="display:inline-flex; align-items:center">
              ${e?"درون‌ریزی JSON":"Import JSON"}
              <input id="vril-import-bundle" type="file" accept="application/json" style="display:none"/>
            </label>
          </div>
        </div>

        <div class="vril-split-2">
          <div>
            <table class="vril-ledger">
              <thead><tr><th>Image ID</th><th>Title</th><th>Boxes</th><th>Version</th><th>Action</th></tr></thead>
              <tbody>
                ${this.engine.datasets.map((t)=>`<tr>
                      <td class="vril-mono"><button type="button" class="vril-btn" data-select-ds="${l(t.imageId)}" style="padding:2px 6px">${l(t.imageId.slice(0,18))}</button></td>
                      <td>${l(t.title)}</td>
                      <td class="vril-mono">${t.boxes.length}</td>
                      <td class="vril-mono">${l(t.datasetVersion)}</td>
                      <td><button type="button" class="vril-btn" data-del-ds="${l(t.imageId)}" style="padding:2px 6px">×</button></td>
                    </tr>`).join("")}
              </tbody>
            </table>
          </div>

          <div class="vril-rail-left">
            ${i?`
                  <div class="vril-field">
                    <label class="vril-field-label" for="vril-ds-title">${e?"عنوان تصویر":"Title"}</label>
                    <input id="vril-ds-title" class="vril-input" value="${l(i.title)}"/>
                  </div>
                  <div class="vril-split-2">
                    <div class="vril-field">
                      <label class="vril-field-label" for="vril-ds-id">Dataset ID</label>
                      <input id="vril-ds-id" class="vril-input" value="${l(i.datasetId)}"/>
                    </div>
                    <div class="vril-field">
                      <label class="vril-field-label" for="vril-ds-ver">Version</label>
                      <input id="vril-ds-ver" class="vril-input" value="${l(i.datasetVersion)}"/>
                    </div>
                  </div>
                  <div class="vril-field">
                    <label class="vril-field-label" for="vril-ds-q">${e?"پرسش پیش‌فرض":"Default Question"}</label>
                    <input id="vril-ds-q" class="vril-input" value="${l(i.defaultQuestion)}"/>
                  </div>
                  <div class="vril-field">
                    <label class="vril-field-label" for="vril-ds-gt">${e?"حقیقت مبنا":"Ground Truth Answer"}</label>
                    <textarea id="vril-ds-gt" class="vril-textarea">${l(i.groundTruthAnswer)}</textarea>
                  </div>
                  <button type="button" class="vril-btn primary" id="vril-ds-save">${e?"ذخیره تغییرات آیتم":"Save Dataset Item"}</button>

                  <div class="vril-rail-dashed">
                    <span class="vril-kicker">${e?"افزودن برچسب شیء (Bounding Box)":"ADD BOUNDING BOX ANNOTATION"}</span>
                    <div class="vril-split-2" style="margin-top:8px">
                      <input id="vril-box-label" class="vril-input" placeholder="Object label (e.g. cup)"/>
                      <input id="vril-box-attrs" class="vril-input" placeholder="Attributes (comma-separated)"/>
                    </div>
                    <div style="display:flex; gap:6px; margin-top:8px">
                      <input id="vril-box-x" type="number" step="0.05" min="0" max="1" value="0.25" class="vril-input" title="x"/>
                      <input id="vril-box-y" type="number" step="0.05" min="0" max="1" value="0.25" class="vril-input" title="y"/>
                      <input id="vril-box-w" type="number" step="0.05" min="0.05" max="1" value="0.3" class="vril-input" title="w"/>
                      <input id="vril-box-h" type="number" step="0.05" min="0.05" max="1" value="0.3" class="vril-input" title="h"/>
                      <button type="button" class="vril-btn" id="vril-box-add">+</button>
                    </div>
                  </div>
                `:""}
          </div>
        </div>
      </section>
    `}renderModelAdaptersView(){let e=this.lang==="fa";return`
      <section class="vril-section">
        <div class="vril-section-head">
          <div>
            <span class="vril-kicker">MODEL ADAPTER ARCHITECTURE // HONEST CONNECTIVITY</span>
            <h2 class="vril-title">${e?"معماری اتصال مدل‌های بینایی ـ زبانی":"Model Adapter Architecture"}</h2>
            <p class="vril-subtitle">${e?"هیچ مدلی بدون اتصال واقعی به‌عنوان فعال گزارش نمی‌شود. در نبود کلید یا سرور، وضعیت «غیرمتصل» نمایش داده می‌شود.":"No model is ever marked connected without a verified live probe. Disconnected adapters refuse inference honestly."}</p>
          </div>
          <button type="button" class="vril-btn primary" id="vril-probe-all">${e?"بررسی اتصال همه مبدل‌ها":"Probe All Adapters"}</button>
        </div>

        <table class="vril-ledger">
          <thead>
            <tr>
              <th>Model Name</th>
              <th>Provider</th>
              <th>Version</th>
              <th>Resolution</th>
              <th>Temp / MaxTok</th>
              <th>Status</th>
              <th>Diagnostics</th>
              <th>Probe</th>
            </tr>
          </thead>
          <tbody>
            ${this.engine.models.map((i)=>`<tr>
                  <td><strong style="color:var(--ice-white)">${l(i.modelName)}</strong><div class="vril-mono" style="font-size:10px; color:var(--subtle-gray)">${l(i.endpointUrl)}</div></td>
                  <td class="vril-mono">${l(i.provider)}</td>
                  <td class="vril-mono">${l(i.modelVersion)}</td>
                  <td class="vril-mono">${l(i.imageResolution)}</td>
                  <td class="vril-mono">${i.temperature} / ${i.maxTokens}</td>
                  <td class="vril-mono" style="color:${i.executionStatus==="connected"?"#82dfff":i.executionStatus==="manual-only"?"#b9c5d0":"#df7272"}">${l(i.executionStatus.toUpperCase())}</td>
                  <td>${l(i.statusReason)}</td>
                  <td><button type="button" class="vril-btn" data-probe-model="${l(i.modelId)}" style="padding:3px 8px">Probe</button></td>
                </tr>`).join("")}
          </tbody>
        </table>

        <div class="vril-rail-dashed">
          <span class="vril-kicker">${e?"اتصال مستقیم Gemini (بدون سرور)":"GEMINI — DIRECT FROM BROWSER (NO SERVER)"}</span>
          <p class="vril-subtitle" style="margin-top:6px">${e?"کلید API شخصی شما فقط در همین مرورگر (localStorage) ذخیره می‌شود و مستقیماً به سرورهای گوگل ارسال می‌شود؛ هیچ سروری از ما در میان نیست. برای امنیت بیشتر کلید را در Google AI Studio به دامنهٔ سایت خود محدود کنید.":"Your personal API key is stored only in this browser (localStorage) and is sent straight to Google — no intermediate server. For safety, restrict the key to your site domain in Google AI Studio."}</p>
          <div class="vril-split-3" style="margin-top:10px">
            <div class="vril-field">
              <label class="vril-field-label" for="vril-gemini-key">Gemini API Key</label>
              <input id="vril-gemini-key" class="vril-input" type="password" autocomplete="off" autocapitalize="off" spellcheck="false" dir="ltr" placeholder="${oe()?"••••••••  (saved)":"AIza..."}"/>
            </div>
            <div class="vril-field">
              <label class="vril-field-label" for="vril-gemini-model">Model Tag</label>
              <input id="vril-gemini-model" class="vril-input" dir="ltr" value="${l(this.engine.models.find((i)=>i.provider==="gemini-direct")?.modelVersion??"gemini-4-hydrogen")}"/>
            </div>
            <div class="vril-btn-row" style="margin-bottom:12px; align-self:end">
              <button type="button" class="vril-btn primary" id="vril-gemini-save">${e?"ذخیره و بررسی":"Save & Probe"}</button>
              <button type="button" class="vril-btn" id="vril-gemini-clear">${e?"حذف کلید":"Remove Key"}</button>
            </div>
          </div>
        </div>

        <div class="vril-rail-dashed">
          <span class="vril-kicker">${e?"افزودن یا ویرایش مبدل محلی / OpenAI-Compatible":"CONFIGURE LOCAL OR OPENAI-COMPATIBLE ADAPTER"}</span>
          <div class="vril-split-3" style="margin-top:10px">
            <div class="vril-field">
              <label class="vril-field-label" for="vril-add-model-name">Model Name</label>
              <input id="vril-add-model-name" class="vril-input" placeholder="e.g. Qwen2-VL-7B Local"/>
            </div>
            <div class="vril-field">
              <label class="vril-field-label" for="vril-add-model-provider">Provider</label>
              <select id="vril-add-model-provider" class="vril-select">
                <option value="ollama-local">ollama-local</option>
                <option value="openai-compatible">openai-compatible</option>
              </select>
            </div>
            <div class="vril-field">
              <label class="vril-field-label" for="vril-add-model-endpoint">Endpoint URL</label>
              <input id="vril-add-model-endpoint" class="vril-input" value="http://localhost:11434/api/chat"/>
            </div>
          </div>
          <div class="vril-split-3">
            <div class="vril-field">
              <label class="vril-field-label" for="vril-add-model-ver">Model Tag / Version</label>
              <input id="vril-add-model-ver" class="vril-input" value="qwen2.5vl:7b"/>
            </div>
            <div class="vril-field">
              <label class="vril-field-label" for="vril-add-model-temp">Temperature</label>
              <input id="vril-add-model-temp" type="number" step="0.1" value="0.0" class="vril-input"/>
            </div>
            <div style="display:flex; align-items:flex-end; margin-bottom:12px">
              <button type="button" class="vril-btn primary" id="vril-add-model-btn">${e?"ذخیره و بررسی اتصال":"Save & Probe Adapter"}</button>
            </div>
          </div>
        </div>
      </section>
    `}renderHistoryView(){let e=this.lang==="fa",i=this.engine.experiments;return`
      <section class="vril-section">
        <div class="vril-section-head">
          <div>
            <span class="vril-kicker">EXPERIMENT LEDGER // IMMUTABLE TRACEABILITY</span>
            <h2 class="vril-title">${e?"تاریخچه و شناسنامه آزمایش‌ها":"Experiment History & Reproducibility Ledger"}</h2>
          </div>
          <div style="display:flex; gap:8px">
            <button type="button" class="vril-btn" id="vril-export-bundle-hist">${e?"خروجی JSON":"Export JSON"}</button>
            <button type="button" class="vril-btn" id="vril-clear-history" ${i.length===0?"disabled":""}>${e?"پاک‌سازی تاریخچه":"Clear History"}</button>
          </div>
        </div>

        <table class="vril-ledger">
          <thead>
            <tr>
              <th>Experiment ID</th>
              <th>Engine / Protocol</th>
              <th>Dataset / Image</th>
              <th>Model</th>
              <th>Intervention</th>
              <th>Seed</th>
              <th>Acc / Ground / Faith / H_r</th>
              <th>Provenance</th>
              <th>×</th>
            </tr>
          </thead>
          <tbody>
            ${i.length?i.map((t)=>`<tr>
                        <td class="vril-mono">${l(t.experimentId)}<div style="font-size:10px; color:var(--subtle-gray)">${l(t.timestamp.slice(0,19))}</div></td>
                        <td class="vril-mono">${l(t.engine)}${t.protocolId?` / ${l(t.protocolId)}`:""}</td>
                        <td class="vril-mono">${l(t.datasetId)}<div style="font-size:10px; color:var(--subtle-gray)">${l(t.imageId)}</div></td>
                        <td class="vril-mono">${l(t.modelId)}</td>
                        <td class="vril-mono">${l(t.interventionType)}</td>
                        <td class="vril-mono">${t.seed}</td>
                        <td class="vril-mono">${S(t.evaluationResults.answerCorrectness)} / ${S(t.evaluationResults.groundingAccuracy)} / ${S(t.evaluationResults.perceptionFaithfulness)} / ${S(t.evaluationResults.hallucinationRate)}</td>
                        <td><span class="vril-provenance ${l(t.provenance)}">${l(t.provenance)}</span></td>
                        <td><button type="button" class="vril-btn" data-del-exp="${l(t.experimentId)}" style="padding:2px 6px">×</button></td>
                      </tr>`).join(""):`<tr><td colspan="9">${l(D(this.lang).noExperimentsYet)}</td></tr>`}
          </tbody>
        </table>
      </section>
    `}renderDocumentationView(){let e=this.lang==="fa",i=D(this.lang),t=this.testResults.filter((a)=>a.status==="PASS").length;return`
      <section class="vril-section">
        <div class="vril-section-head">
          <div>
            <span class="vril-kicker">SCIENTIFIC FORMULAS, ETHICS & QUALITY VERIFICATION</span>
            <h2 class="vril-title">${e?"تعاریف عملیاتی شاخص‌ها و آزمون اعتبار علمی":"Operational Metric Formulas & Scientific Verification Suite"}</h2>
          </div>
          <button type="button" class="vril-btn primary" id="vril-run-tests">${l(i.runVerificationSuite)}</button>
        </div>

        ${this.testResults.length?`<div class="vril-rail-dotted" style="margin-bottom:18px">
                <div class="vril-mono" style="margin-bottom:8px; color:var(--electric-cyan)">
                  VERIFICATION SUMMARY: ${t} / ${this.testResults.length} PASSED
                </div>
                <table class="vril-ledger">
                  <thead><tr><th>ID</th><th>Category</th><th>Test</th><th>Status</th><th>Details</th><th>ms</th></tr></thead>
                  <tbody>
                    ${this.testResults.map((a)=>`<tr>
                          <td class="vril-mono">${l(a.id)}</td>
                          <td class="vril-mono">${l(a.category)}</td>
                          <td>${l(e?a.nameFa:a.nameEn)}</td>
                          <td class="vril-mono" style="color:${a.status==="PASS"?"#82dfff":"#df7272"}">${a.status}</td>
                          <td>${l(a.details)}</td>
                          <td class="vril-mono">${a.durationMs}</td>
                        </tr>`).join("")}
                  </tbody>
                </table>
              </div>`:`<div class="vril-notice">${e?"برای اجرای آزمون‌های فرمول، آماری، پایداری عددی، صداقت مدل و بازتولیدپذیری دکمه بالا را بزنید.":'Click "Run Scientific Verification Suite" to execute live formula, statistical, NaN/Infinity, storage, and honesty checks.'}</div>`}

        <div class="vril-split-2">
          ${Me.map((a)=>`
              <div class="vril-rail-left" style="margin-bottom:16px">
                <strong style="color:var(--ice-white)">${l(e?a.nameFa:a.nameEn)}</strong>
                <div class="vril-formula">${l(a.formulaLatex)}</div>
                <div style="font-size:11.5px; color:var(--chrome-silver)">
                  <div><strong>${e?"متغیرها:":"Variables:"}</strong> ${l(e?a.variablesFa:a.variablesEn)}</div>
                  <div><strong>${e?"دامنه و جهت مطلوب:":"Range & Direction:"}</strong> ${l(a.range)} · ${l(e?a.directionFa:a.directionEn)}</div>
                  <div><strong>${e?"تفسیر:":"Interpretation:"}</strong> ${l(e?a.interpretationFa:a.interpretationEn)}</div>
                  <div style="color:var(--subtle-gray)"><strong>${e?"محدودیت علمی:":"Limitation:"}</strong> ${l(e?a.limitationsFa:a.limitationsEn)}</div>
                </div>
              </div>
            `).join("")}
        </div>
      </section>
    `}bindEvents(){document.getElementById("vril-lang-toggle")?.addEventListener("click",()=>{this.setLanguage(this.lang==="en"?"fa":"en")}),this.root.querySelectorAll("[data-nav]").forEach((t)=>{t.addEventListener("click",()=>{let a=t.getAttribute("data-nav");if(a)this.activeNav=a,this.statusMessage=null,this.render()})});let e=document.getElementById("vril-dataset-select");e?.addEventListener("change",()=>{this.selectedDatasetId=e.value;let t=this.getDataset();this.selectedBoxId=t?.boxes[0]?.id??"",this.predictedBox=void 0,this.cfIntervenedUrl=void 0,this.cfPerturbationL2=void 0,this.render()});let i=document.getElementById("vril-model-select");if(i?.addEventListener("change",()=>{this.selectedModelId=i.value,this.render()}),this.activeNav==="visual-grounding")this.setupGroundingCanvas(),this.bindGroundingEvents();else if(this.activeNav==="counterfactual-lab")this.bindCounterfactualEvents();else if(this.activeNav==="faithfulness-analysis")this.bindFaithfulnessEvents();else if(this.activeNav==="hallucination-bias")this.bindHallucinationEvents();else if(this.activeNav==="benchmark")this.bindBenchmarkEvents();else if(this.activeNav==="statistics")this.bindStatisticsEvents();else if(this.activeNav==="datasets")this.bindDatasetsEvents();else if(this.activeNav==="model-adapters")this.bindModelAdaptersEvents();else if(this.activeNav==="experiment-history")this.bindHistoryEvents();else if(this.activeNav==="documentation")this.bindDocumentationEvents()}setupGroundingCanvas(){let e=document.getElementById("vril-grounding-canvas"),i=this.getDataset();if(!e||!i?.dataUrl)return;let t=e.getContext("2d");if(!t)return;let a=new Image;a.onload=()=>{e.width=a.naturalWidth||640,e.height=a.naturalHeight||400;let n=()=>{t.clearRect(0,0,e.width,e.height),t.drawImage(a,0,0,e.width,e.height);for(let r of i.boxes)t.save(),t.strokeStyle=r.id===this.selectedBoxId?"#82dfff":"rgba(185,197,208,0.65)",t.lineWidth=r.id===this.selectedBoxId?2.5:1.5,t.setLineDash([5,4]),t.strokeRect(r.x*e.width,r.y*e.height,r.w*e.width,r.h*e.height),t.fillStyle="#82dfff",t.font="12px ui-monospace, monospace",t.fillText(`GT:${r.label}`,r.x*e.width+4,Math.max(14,r.y*e.height-4)),t.restore();let o=this.draftBox??this.predictedBox;if(o)t.save(),t.strokeStyle="#eaf6ff",t.lineWidth=2,t.strokeRect(o.x*e.width,o.y*e.height,o.w*e.width,o.h*e.height),t.fillStyle="#eaf6ff",t.font="12px ui-monospace, monospace",t.fillText("PRED",o.x*e.width+4,o.y*e.height+14),t.restore()};n();let s=(o)=>{let r=e.getBoundingClientRect();return{x:Math.max(0,Math.min(1,(o.clientX-r.left)/r.width)),y:Math.max(0,Math.min(1,(o.clientY-r.top)/r.height))}};e.onpointerdown=(o)=>{o.preventDefault();try{e.setPointerCapture(o.pointerId)}catch{}this.drawStart=s(o)},e.onpointermove=(o)=>{if(!this.drawStart)return;let r=s(o);this.draftBox={id:"pred-box",label:"predicted",attributes:[],x:Math.min(this.drawStart.x,r.x),y:Math.min(this.drawStart.y,r.y),w:Math.max(0.02,Math.abs(r.x-this.drawStart.x)),h:Math.max(0.02,Math.abs(r.y-this.drawStart.y))},n()},e.onpointercancel=()=>{this.drawStart=null,this.draftBox=null,n()},e.onpointerup=()=>{if(this.draftBox)this.predictedBox=this.draftBox,this.draftBox=null,this.drawStart=null,this.render();this.drawStart=null}},a.src=i.dataUrl}bindGroundingEvents(){document.getElementById("vril-clear-pred-box")?.addEventListener("click",()=>{this.predictedBox=void 0,this.render()});let e=document.getElementById("vril-vg-box");e?.addEventListener("change",()=>{this.selectedBoxId=e.value,this.setupGroundingCanvas()}),document.getElementById("vril-vg-run")?.addEventListener("click",async()=>{let i=this.getDataset();if(!i)return;let t=document.getElementById("vril-vg-prompt").value,a=document.getElementById("vril-vg-gt").value,n=document.getElementById("vril-vg-manual")?.value,s=Number(document.getElementById("vril-vg-seed").value)||42;this.busy=!0,this.render();let o=await this.engine.recordManualOrLiveExperiment({engine:"visual-grounding",datasetItem:i,model:this.getModel(),prompt:t,groundTruth:a,manualResponse:n,predictedBox:this.predictedBox,targetBoxId:this.selectedBoxId,seed:s});if(this.busy=!1,o.error)this.statusMessage={kind:"error",text:o.error};else this.voidCore.pulse(1.1),this.statusMessage={kind:"info",text:`Recorded ${o.record?.experimentId} (Grounding=${S(o.record?.evaluationResults.groundingAccuracy)})`};this.render()})}bindCounterfactualEvents(){let e=document.getElementById("vril-cf-type");e?.addEventListener("change",()=>{this.cfIntervention=e.value,this.cfRelevant=!(this.cfIntervention==="background_modification"||this.cfIntervention==="distractor_injection"),this.render()});let i=document.getElementById("vril-cf-box");i?.addEventListener("change",()=>{this.selectedBoxId=i.value});let t=document.getElementById("vril-cf-rel");t?.addEventListener("change",()=>{this.cfRelevant=t.value==="true"});let a=document.getElementById("vril-cf-intensity");a?.addEventListener("input",()=>{this.cfIntensity=Number(a.value);let n=document.getElementById("vril-cf-int-label");if(n)n.textContent=`${Math.round(this.cfIntensity*100)}%`}),document.getElementById("vril-cf-preview")?.addEventListener("click",async()=>{let n=this.getDataset();if(!n?.dataUrl)return;let s=n.boxes.find((r)=>r.id===this.selectedBoxId)??n.boxes[0],o=await de({imageDataUrl:n.dataUrl,interventionType:this.cfIntervention,targetBox:s,seed:this.statSeed,intensity:this.cfIntensity});this.cfIntervenedUrl=o.dataUrl,this.cfPerturbationL2=o.perturbationL2,this.cfSummary=o.summary,this.voidCore.pulse(0.8),this.render()}),document.getElementById("vril-cf-run")?.addEventListener("click",async()=>{let n=this.getDataset();if(!n)return;let s=document.getElementById("vril-cf-prompt").value,o=document.getElementById("vril-cf-gt").value,r=document.getElementById("vril-cf-manual-a")?.value,d=document.getElementById("vril-cf-manual-b")?.value;this.busy=!0,this.render();let u=await this.engine.recordManualOrLiveExperiment({engine:"counterfactual",datasetItem:n,model:this.getModel(),prompt:s,groundTruth:o,manualResponse:r,manualIntervenedResponse:d,targetBoxId:this.selectedBoxId,interventionType:this.cfIntervention,interventionRelevant:this.cfRelevant,seed:this.statSeed});if(this.busy=!1,u.intervenedDataUrl)this.cfIntervenedUrl=u.intervenedDataUrl;if(u.error)this.statusMessage={kind:"error",text:u.error};else this.voidCore.pulse(1.3),this.statusMessage={kind:"info",text:`Counterfactual trial ${u.record?.experimentId} saved (S_v=${S(u.record?.evaluationResults.counterfactualSensitivity)}).`};this.render()})}bindFaithfulnessEvents(){let e=document.getElementById("vril-faith-dataset");e?.addEventListener("change",()=>{this.selectedDatasetId=e.value}),document.getElementById("vril-faith-run")?.addEventListener("click",async()=>{let i=this.getDataset(),t=document.getElementById("vril-faith-text").value;if(!i)return;if(!t.trim()){this.statusMessage={kind:"warn",text:"Enter model explanation text to analyze claims."},this.render();return}let a=this.engine.models.find((s)=>s.provider==="manual-log")??this.getModel(),n=await this.engine.recordManualOrLiveExperiment({engine:"faithfulness",datasetItem:i,model:a,prompt:i.defaultQuestion,groundTruth:i.groundTruthAnswer,manualResponse:t,seed:this.statSeed});if(n.error)this.statusMessage={kind:"error",text:n.error};else this.voidCore.pulse(0.9),this.statusMessage={kind:"info",text:`Extracted ${n.record?.claims.length??0} claims (Faithfulness=${S(n.record?.evaluationResults.perceptionFaithfulness)}).`};this.render()})}bindHallucinationEvents(){document.getElementById("vril-bias-run")?.addEventListener("click",async()=>{let e=this.getDataset();if(!e)return;let i=document.getElementById("vril-bias-prompt").value,t=document.getElementById("vril-bias-manual")?.value,a=document.getElementById("vril-bias-type").value;this.busy=!0,this.render();let n=await this.engine.recordManualOrLiveExperiment({engine:"hallucination",datasetItem:e,model:this.getModel(),prompt:i,groundTruth:e.groundTruthAnswer,manualResponse:t,interventionType:a==="distractor"?"distractor_injection":"none",seed:this.statSeed,notes:`Bias axis: ${a}`});if(this.busy=!1,n.error)this.statusMessage={kind:"error",text:n.error};else this.voidCore.pulse(1),this.statusMessage={kind:"info",text:`Hallucination probe ${n.record?.experimentId} recorded (H_r=${S(n.record?.evaluationResults.hallucinationRate)}).`};this.render()})}bindBenchmarkEvents(){let e=document.getElementById("vril-protocol-select");e?.addEventListener("change",()=>{this.selectedProtocolId=e.value,this.render()});let i=document.getElementById("vril-task-select");i?.addEventListener("change",()=>{this.selectedTaskId=i.value,this.render()}),document.getElementById("vril-bench-run")?.addEventListener("click",async()=>{let t=this.getDataset();if(!t)return;let a=ee.find((r)=>r.id===this.selectedProtocolId)??ee[0],n=document.getElementById("vril-bench-prompt").value,s=document.getElementById("vril-bench-manual")?.value;this.busy=!0,this.render();let o=await this.engine.recordManualOrLiveExperiment({engine:"benchmark",datasetItem:t,model:this.getModel(),prompt:n,groundTruth:t.groundTruthAnswer,manualResponse:s,manualIntervenedResponse:a.defaultIntervention!=="none"?s:void 0,protocolId:this.selectedProtocolId,taskId:this.selectedTaskId,interventionType:a.defaultIntervention,interventionRelevant:!0,seed:this.statSeed});if(this.busy=!1,o.error)this.statusMessage={kind:"error",text:o.error};else this.voidCore.pulse(1.1),this.statusMessage={kind:"info",text:`Protocol [${this.selectedProtocolId}] recorded (${o.record?.experimentId}).`};this.render()}),document.getElementById("vril-hyp-save")?.addEventListener("click",async()=>{let t=document.getElementById("vril-hyp-statement").value.trim(),a=document.getElementById("vril-hyp-metric").value,n=document.getElementById("vril-hyp-dir").value,s=Number(document.getElementById("vril-hyp-thresh").value);if(!t)return;await this.engine.registerHypothesis({hypothesisId:z("HYP"),protocolId:this.selectedProtocolId,titleEn:this.selectedProtocolId,titleFa:this.selectedProtocolId,statement:t,expectedDirection:n,targetMetric:a,threshold:Number.isFinite(s)?s:0.7,status:"pending",createdAt:new Date().toISOString()})})}bindStatisticsEvents(){document.getElementById("vril-stat-apply")?.addEventListener("click",()=>{this.statGroupAEngine=document.getElementById("vril-stat-a").value,this.statGroupBEngine=document.getElementById("vril-stat-b").value,this.statSeed=Number(document.getElementById("vril-stat-seed").value)||42,this.statResamples=Math.max(100,Math.min(1e4,Number(document.getElementById("vril-stat-resamples").value)||1000)),this.render()}),this.root.querySelectorAll("[data-raw-chart]").forEach((e)=>{e.addEventListener("click",()=>{let i=e.getAttribute("data-raw-chart");if(this.rawChartOpen.has(i))this.rawChartOpen.delete(i);else this.rawChartOpen.add(i);this.render()})}),this.root.querySelectorAll("[data-report]").forEach((e)=>{e.addEventListener("click",()=>{let i=e.getAttribute("data-report"),t={title:"VRIL Empirical Vision-Language Faithfulness Report",language:this.lang,experiments:this.engine.experiments,hypotheses:this.engine.hypotheses,researchProblem:"Distinguishing visual evidence grounding and behavioral reasoning faithfulness from surface answer accuracy in Vision-Language Models.",methodologyNote:"Controlled visual interventions (removal, substitution, relocation, occlusion, distractor injection) paired with seeded bootstrap, exact McNemar, and ECE calibration.",limitationsNote:"Behavioral counterfactual sensitivity does not constitute direct access to internal neural weights or mechanistic circuits."};if(i==="json")q("vril-research-report.json",JSON.stringify(Ee(t),null,2),"application/json");else if(i==="csv")q("vril-experiments.csv",Ne(this.engine.experiments),"text/csv");else if(i==="md")q("vril-research-report.md",Ie(t),"text/markdown");else if(i==="html")q("vril-research-report.html",we(t),"text/html");else if(i==="pdf"){let a=we(t),n=URL.createObjectURL(new Blob([a],{type:"text/html"})),s=document.createElement("iframe");s.style.display="none",s.src=n,document.body.appendChild(s),s.onload=()=>{s.contentWindow?.print(),setTimeout(()=>{s.remove(),URL.revokeObjectURL(n)},2000)}}})})}bindDatasetsEvents(){let e=document.getElementById("vril-upload-images");e?.addEventListener("change",async()=>{let t=Array.from(e.files??[]);for(let a of t){let n=await new Promise((r,d)=>{let u=new FileReader;u.onload=()=>r(String(u.result)),u.onerror=()=>d(u.error),u.readAsDataURL(a)}),s=await new Promise((r)=>{let d=new Image;d.onload=()=>r({w:d.naturalWidth,h:d.naturalHeight}),d.onerror=()=>r({w:640,h:480}),d.src=n}),o={imageId:z("IMG"),datasetId:"user-uploaded-dataset",datasetVersion:"1.0.0",title:a.name,mimeType:a.type||"image/png",width:s.w,height:s.h,dataUrl:n,boxes:[{id:z("BOX"),label:"primary_object",attributes:[],x:0.25,y:0.25,w:0.5,h:0.5}],relations:[],defaultQuestion:"Describe the main object and its spatial location.",groundTruthAnswer:"",groundTruthAttributes:[],tags:["uploaded"],createdAt:new Date().toISOString()};await this.engine.addDatasetItem(o),this.selectedDatasetId=o.imageId}}),this.root.querySelectorAll("[data-select-ds]").forEach((t)=>{t.addEventListener("click",()=>{this.selectedDatasetId=t.getAttribute("data-select-ds"),this.render()})}),this.root.querySelectorAll("[data-del-ds]").forEach((t)=>{t.addEventListener("click",async()=>{await this.engine.deleteDatasetItem(t.getAttribute("data-del-ds"))})}),document.getElementById("vril-ds-save")?.addEventListener("click",async()=>{let t=this.getDataset();if(!t)return;t.title=document.getElementById("vril-ds-title").value,t.datasetId=document.getElementById("vril-ds-id").value,t.datasetVersion=document.getElementById("vril-ds-ver").value,t.defaultQuestion=document.getElementById("vril-ds-q").value,t.groundTruthAnswer=document.getElementById("vril-ds-gt").value,await this.engine.addDatasetItem(t),this.statusMessage={kind:"info",text:`Saved dataset item ${t.imageId}.`},this.render()}),document.getElementById("vril-box-add")?.addEventListener("click",async()=>{let t=this.getDataset();if(!t)return;let a=document.getElementById("vril-box-label").value.trim(),n=document.getElementById("vril-box-attrs").value.split(",").map((u)=>u.trim()).filter(Boolean),s=Number(document.getElementById("vril-box-x").value)||0.2,o=Number(document.getElementById("vril-box-y").value)||0.2,r=Number(document.getElementById("vril-box-w").value)||0.3,d=Number(document.getElementById("vril-box-h").value)||0.3;if(!a)return;t.boxes.push({id:z("BOX"),label:a,attributes:n,x:s,y:o,w:r,h:d}),await this.engine.addDatasetItem(t)}),document.getElementById("vril-export-bundle")?.addEventListener("click",async()=>{let t=await this.engine.storage.exportBundle();q("vril-dataset-bundle.json",JSON.stringify(t,null,2),"application/json")});let i=document.getElementById("vril-import-bundle");i?.addEventListener("change",async()=>{let t=i.files?.[0];if(!t)return;try{let a=JSON.parse(await t.text()),n=await this.engine.storage.importBundle(a);await this.engine.init(),this.statusMessage={kind:"info",text:`Imported ${n.datasets} datasets, ${n.experiments} experiments.`},this.render()}catch(a){this.statusMessage={kind:"error",text:a instanceof Error?a.message:"Import failed"},this.render()}})}bindModelAdaptersEvents(){document.getElementById("vril-probe-all")?.addEventListener("click",()=>{this.engine.probeAllModels()}),this.root.querySelectorAll("[data-probe-model]").forEach((e)=>{e.addEventListener("click",()=>{this.engine.probeSingleModel(e.getAttribute("data-probe-model"))})}),document.getElementById("vril-gemini-save")?.addEventListener("click",async()=>{let e=document.getElementById("vril-gemini-key"),i=document.getElementById("vril-gemini-model");if(e.value.trim())ve(e.value);let t=this.engine.models.find((a)=>a.provider==="gemini-direct");if(t)await this.engine.saveModelConfig({...t,modelVersion:i.value.trim()||t.modelVersion,statusReason:"Probing..."})}),document.getElementById("vril-gemini-clear")?.addEventListener("click",async()=>{ve("");let e=this.engine.models.find((i)=>i.provider==="gemini-direct");if(e)await this.engine.saveModelConfig({...e,statusReason:"Probing..."})}),document.getElementById("vril-add-model-btn")?.addEventListener("click",async()=>{let e=document.getElementById("vril-add-model-name").value.trim(),i=document.getElementById("vril-add-model-provider").value,t=document.getElementById("vril-add-model-endpoint").value.trim(),a=document.getElementById("vril-add-model-ver").value.trim(),n=Number(document.getElementById("vril-add-model-temp").value);if(!e||!t)return;await this.engine.saveModelConfig({modelId:z("MDL"),modelName:e,provider:i,modelVersion:a||"custom",endpointUrl:t,inputConfig:"multimodal",outputConfig:"text/plain",imageResolution:"native",promptTemplate:"{{prompt}}",temperature:Number.isFinite(n)?n:0,maxTokens:1024,executionStatus:"unavailable",statusReason:"Probing..."})})}bindHistoryEvents(){this.root.querySelectorAll("[data-del-exp]").forEach((e)=>{e.addEventListener("click",()=>{this.engine.deleteExperiment(e.getAttribute("data-del-exp"))})}),document.getElementById("vril-clear-history")?.addEventListener("click",()=>{this.engine.clearAllExperiments()}),document.getElementById("vril-export-bundle-hist")?.addEventListener("click",async()=>{let e=await this.engine.storage.exportBundle();q("vril-full-archive.json",JSON.stringify(e,null,2),"application/json")})}bindDocumentationEvents(){document.getElementById("vril-run-tests")?.addEventListener("click",async()=>{this.testResults=await ke(),this.voidCore.pulse(1.2),this.render()})}static adapterRunner=Y;static evaluator=Z;static aggregator=Q}class Re{constructor(){this.target=null;this.latest={}}attach(e){this.target=e,e.setTelemetry(this.latest)}setTelemetry(e){this.latest={...this.latest,...e},this.target?.setTelemetry(e)}pulse(e=1){this.target?.pulse(e)}}async function Pe(){let e=new Re,i=new be;await i.init();let t=document.getElementById("vril-root");if(t)new Se(t,i,e);qe(e)}async function qe(e){try{let i=new URL("./xr-core.js",import.meta.url).href,t=await Je(import(i),20000);e.attach(await t.startXrCore()),document.documentElement.classList.add("has-3d")}catch(i){console.info("[VRIL] 3D/XR layer unavailable — continuing with the 2D laboratory.",i)}}function Je(e,i){return new Promise((t,a)=>{let n=setTimeout(()=>a(Error("timeout")),i);e.then((s)=>{clearTimeout(n),t(s)},(s)=>{clearTimeout(n),a(s)})})}if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",()=>void Pe());else Pe();
