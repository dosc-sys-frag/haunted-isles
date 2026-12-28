"""Tries the ferryman's coins with a made-up account, on a phone and a computer at once. Nothing touches the real database.
The account software is needed as a file:  npm pack @supabase/supabase-js && tar xzf supabase-*.tgz
Then:  python3 tools/try-coins.py https://haunted-isles-draft.jameseasley001.workers.dev package/dist/umd/supabase.js
Every coin should reach the account at the step where it's found, and "refused" should be empty. About three minutes."""
import sys,json,re,time,base64
from playwright.sync_api import sync_playwright
U=sys.argv[1]; LIB=open(sys.argv[2]).read()
UID='00000000-0000-4000-8000-000000000001'; DB={}; LOG=[]
b64=lambda d: base64.urlsafe_b64encode(json.dumps(d).encode()).decode().rstrip('=')
exp=int(time.time())+86400
USER={"id":UID,"email":"test@example.com","aud":"authenticated","role":"authenticated","app_metadata":{},"user_metadata":{},"created_at":"2026-01-01T00:00:00Z"}
TOK=b64({"alg":"HS256","typ":"JWT"})+'.'+b64({"sub":UID,"exp":exp,"role":"authenticated"})+'.x'
SES=json.dumps({"access_token":TOK,"refresh_token":"r","token_type":"bearer","expires_in":86400,"expires_at":exp,"user":USER})
H={'access-control-allow-origin':'*','access-control-allow-headers':'*','access-control-allow-methods':'*','content-type':'application/json'}
def back(r):
    q=r.request; u=q.url
    if q.method=='OPTIONS': return r.fulfill(status=200,headers=H,body='')
    if '/rest/v1/favourites' in u:
        if q.method=='POST':
            for x in json.loads(q.post_data):
                if not re.fullmatch('[a-z0-9]{1,24}',x['place_id']): LOG.append('REFUSED '+x['place_id']); return r.fulfill(status=400,headers=H,body='{"message":"check"}')
                DB[x['place_id']]=dict(place_id=x['place_id'],kept=x['kept'],updated_at=x['updated_at'])
            return r.fulfill(status=201,headers=H,body='')
        return r.fulfill(status=200,headers=H,body=json.dumps(list(DB.values())))
    if '/auth/v1/user' in u: return r.fulfill(status=200,headers=H,body=json.dumps(USER))
    return r.fulfill(status=200,headers=H,body='[]')
P=dict(knucker='knucker-hole',brigidwell='st-brigids-well-liscannor',scarborough='scarborough-castle',shovell='admirals-grave',carabrownie='brownie-of-cara')
favs="Object.keys(JSON.parse(localStorage.getItem('hi-favs')||'{}')).filter(k=>k.startsWith('coin')).sort()"
with sync_playwright() as p:
    b=p.chromium.launch(args=['--use-gl=swiftshader'])
    def dev(n,w,h,signed=True):
        c=b.new_context(viewport=dict(width=w,height=h),ignore_https_errors=True)
        c.route('https://oyshorvqybvrrwtydket.supabase.co/**',back); c.route('**/supabase-js@**',lambda r:r.fulfill(status=200,headers={'content-type':'text/javascript','access-control-allow-origin':'*'},body=LIB))
        if signed: c.add_init_script(f"if(!localStorage.getItem('hi-auth')){{localStorage.setItem('hi-auth',{json.dumps(SES)});localStorage.setItem('hi-owner','{UID}')}}")
        q=c.new_page(); q.on('pageerror',lambda e:print('ERR',n,e)); q.on('console',lambda m:'sync' in m.text and print('CONSOLE',n,m.text)); return q
    def own(q,i):
        q.goto(f'{U}/places/{P[i]}/'); q.wait_for_selector('.coin-lie',timeout=9000); q.wait_for_timeout(700); q.evaluate("document.querySelector('.coin-lie').click()"); q.wait_for_timeout(2600)
    def keep(q): q.evaluate("document.querySelector('.coin-up button').click()"); q.wait_for_timeout(2500)
    A=dev('phone',390,844); B=dev('computer',1280,800)
    own(A,'knucker'); keep(A); print('1. phone, own page, one coin. With the account:',sorted(DB))
    A.goto(U+'/account.html'); A.wait_for_timeout(4000); print('2. phone opens Your Haunted Isles. With the account:',sorted(DB))
    A.goto(U+'/index.html#p-brigidwell'); A.wait_for_selector('.coin-lie',timeout=20000,state='attached'); A.wait_for_timeout(1500); A.evaluate("document.querySelector('.coin-lie').click()"); A.wait_for_timeout(2600); keep(A); print('3. phone, from the map. With the account:',sorted(DB))
    B.goto(U+'/account.html'); B.wait_for_timeout(4500); print('4. computer has:',B.evaluate(favs),'| shown:',B.evaluate("document.querySelectorAll('#coins img').length"))
    B.goto(U+'/places/knucker-hole/'); B.wait_for_timeout(1500); print('5. computer, a coin already found is off its page:',B.evaluate("!document.querySelector('.coin-lie')"))
    own(B,'scarborough'); keep(B); print('5b. straight after picking it up on its own page:',sorted(DB)); A.goto(U+'/places/scarborough-castle/'); A.wait_for_timeout(5000); print('5c. phone opens the same page, coin gone:',A.evaluate("!document.querySelector('.coin-lie')")); own(B,'shovell'); keep(B); print('6. computer, two more on their own pages. With the account:',sorted(DB))
    B.goto(U+'/places.html'); B.wait_for_timeout(4000); print('7. then opens Places. With the account:',sorted(DB))
    A.goto(U+'/account.html'); A.wait_for_timeout(4500); print('8. phone has:',A.evaluate(favs),'| shown:',A.evaluate("document.querySelectorAll('#coins img').length"))
    own(A,'carabrownie'); A.evaluate("document.querySelector('.coin-up button').click()"); A.wait_for_timeout(32000); print('9. phone, the fifth, turned over:',A.url.split('/')[-1],'star' if 'coinstar' in DB else 'NO STAR','| with the account:',sorted(DB))
    B.goto(U+'/index.html'); B.wait_for_timeout(9000); print('10. computer opens the map. Has the star kept:', 'coinstar' in B.evaluate(favs))
    B.goto(U+'/account.html'); B.wait_for_timeout(4000); print('11. computer, Your Haunted Isles:',B.evaluate("[document.querySelectorAll('#coins img').length,(document.querySelector('.fh-coins a.btn')||{}).textContent]"))
    C=dev('new phone',390,844); C.goto(U+'/index.html#g-ferryman'); C.wait_for_timeout(9000); t=C.evaluate("document.body.innerText.includes(\"The ferryman's star\")"); print('12. a brand new phone, straight to the star, first visit:',t)
    C.reload(); C.wait_for_timeout(9000); print('13. the same after a reload:',C.evaluate("document.body.innerText.includes(\"The ferryman's star\")"))
    print('refused:',LOG); b.close()
