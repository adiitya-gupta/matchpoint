# MatchPoint: live karne ka guide

Ye folder ek **static website** hai. Static ka matlab: koi server ya database nahi chahiye, sirf files host karni hain. Isliye free hosting par chalta hai.

## Folder me kya hai
- `index.html`: **landing page** (jo link kholne par dikhta hai) jisme Download app button hai.
- `app.html`: poora MatchPoint app (ek hi file). Install karne ke baad ye khulta hai.
- `privacy.html`: privacy page (Google verification me bhi lagta hai).
- `manifest.webmanifest`: phone/laptop ko batata hai ki ye app install ho sakta hai (naam, icon, color).
- `sw.js`: service worker. Ye ek chhoti script hai jo app ki files ko phone me save karke rakhti hai, taaki internet na ho tab bhi app khul jaye.
- `icons/`: app ke icons.
- `_headers`, `vercel.json`: hosting ki settings (kaunsi file cache hogi). Dono me se tere host ke hisaab se ek kaam aata hai.
- `robots.txt`: Google ko batata hai ki site index kar sakta hai.

## Step 1: Apne laptop par test kar (2 min)
1. Folder ke andar Command Prompt khol.
2. Ye chala: `python -m http.server 8000`
3. Chrome me `http://localhost:8000` khol. Landing page dikhega. Download app dabake install check kar.

## Step 2: Internet par daal (sabse aasan: Netlify)
1. `app.netlify.com/drop` kholo aur account banao (free).
2. Pura folder (`site` ya jo bhi naam ho) page par drag karke chhod do.
3. 10 second me tujhe `https://kuch-naam.netlify.app` link mil jayega. Wo tera live app hai.
4. Chaahe to Site settings me naam badal le (jaise `matchpoint-india`).

Dusre options: **GitHub Pages** (repo banao, files upload karo, Settings > Pages > Deploy from branch) ya **Vercel** (vercel.com par folder import karo). Teeno me `https` apne aap milta hai, aur wahi chahiye.

## 1000+ log download kar sakein, ye kaise hoga
Ye sirf files hain, koi server nahi. Ek user ka total download lagbhag 60-100 KB hota hai (app compress hoke). 1000 users ka matlab kuch sau MB, jo free hosting par aaram se aata hai (GitHub Pages ya Cloudflare Pages jaise static hosts). Free plans ki limits badalti rehti hain, isliye host chunte waqt uska current limit page ek baar dekh le.
Jobs har user ke apne browser se load hoti hain, to sabka load ek jagah nahi padta.

## Step 3: Gmail se mail bhejna chalu kar (live link par)
Live link `https` hota hai, isliye ab localhost ki zarurat nahi.
1. Google Cloud Console > APIs & Services > Credentials me apne OAuth Client ID ko khol.
2. **Authorized JavaScript origins** me apna live link daal, jaise `https://matchpoint-india.netlify.app` (end me `/` mat lagana).
3. Save karo. Kuch minute lag sakte hain.
4. Live app me Profile > One-click Gmail send me Client ID daal.

## Step 4: Dusre logon ko dene se pehle ye samajh le (zaroori)
- Jab tak Google ka **verification** nahi hota, Gmail wala feature sirf kuch logon tak limited rahta hai. Google ke hisaab se unverified app par 100 naye users ki limit lagti hai, aur users ko "unverified app" ki warning dikhti hai.
- Is app ke Gmail scopes (`gmail.send` aur `gmail.readonly`) sensitive/restricted category me aate hain. Verification me Google privacy policy, app ka homepage aur ye batana maangta hai ki tu data ka kya karta hai. Isme kai hafte lag sakte hain.
- Ye app Gmail ka data kisi server par nahi bhejta (sab browser me hota hai). Google ka security assessment tab lagta hai jab restricted data server par store ya transmit ho. Phir bhi apne case me exact requirement Google ki official page par ek baar dekh le: developers.google.com/identity/protocols/oauth2/production-readiness/restricted-scope-verification
- Tab tak test mode me OAuth consent screen par **Test users** me jinko dena ho unke Gmail add kar de.
- Bina Gmail ke bhi app poora chalta hai: Apply button, Ask chat, Tracker, Job Lab sab.

## Naya version daalna ho to
1. `app.html` (ya `index.html`) badal.
2. `sw.js` me upar `VERSION` ki value badal de (jaise `mp-v20-2`). Isse purani saved files saaf ho jati hain.
3. Netlify par folder dobara drag kar. Users ko "New version ready: Reload" dikhega.

## Phone par install
- Android Chrome: menu me "Install app" ya app ke upar ka **Install app** button.
- iPhone Safari: Share button > **Add to Home Screen**. (iPhone par install button nahi dikhta, ye Apple ka rule hai.)

## Abhi kya baaki hai (honest list)
- Jobs ab bhi seedha browser se public feeds se aati hain. Jo site browser se allow nahi karti, wo add nahi ho sakti. Bahut zyada jobs ke liye ek backend chahiye.
- `privacy.html` bana hai, par usme contact email `adityaofficial9918@gmail.com` hai. Agar public ke liye alag email chahiye to us file me badal de. Terms page abhi nahi bana.
- "Download app" ka matlab web app install hai (PWA). Play Store wali APK abhi nahi hai. Wo baad me pwabuilder.com se banayi ja sakti hai, par Play Store ke liye Google developer account (ek baar ka fees) lagta hai.
- Kitne logon ne install kiya, ye gin'ne ke liye abhi analytics nahi hai.
- Koi login/accounts nahi: tracker aur CV sirf us device me rehte hain.
