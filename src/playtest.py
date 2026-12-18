"""Replay real keyboard input against the built game. For software rendering
use FAST=1 to omit intermediate WebGL draw calls between screenshots."""
import os, re, sys
from pathlib import Path
# The game's text includes arrows and other symbols that Windows consoles
# can't print in their default code page.
sys.stdout.reconfigure(encoding='utf-8')
from playwright.sync_api import sync_playwright
base = Path(__file__).resolve().parent
game = (base.parent / 'LoveVerse-Skyfall.html').as_uri()
shots = base / 'captures'
shots.mkdir(exist_ok=True)
errors = []
with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path=os.environ.get('CHROMIUM'),
                                 args=['--enable-unsafe-swiftshader','--use-angle=swiftshader'])
    page = browser.new_page(viewport={'width':896,'height':504})
    page.on('pageerror',lambda e:errors.append(str(e)))
    page.on('console',lambda m:errors.append(m.text) if m.type=='error' else None)
    page.add_init_script("""
    let time=performance.now(),frames=[],omit=false;
    window.requestAnimationFrame=cb=>frames.push(cb);
    if (%s) {
        for(const name of ['drawElements','drawArrays','drawArraysInstanced','drawElementsInstanced','clear','blitFramebuffer']){
            const proto=WebGL2RenderingContext.prototype,draw=proto[name];
            proto[name]=function(...args){ if(!omit)return draw.apply(this,args) };
        }
    }
    window.advance=(count,ms,fast=true)=>{
        while(count-->0){
            omit=fast;
            let tick=frames;frames=[];time+=ms;tick.forEach(cb=>cb(time));
        }
    }
    """ % ('true' if os.getenv('FAST')=='1' else 'false'))
    def frames(n=1,ms=100):
        page.evaluate('([n,ms])=>advance(n,ms)',[n,ms])
    profile = os.getenv('PROFILE_MEMORY') == '1'
    cdp = page.context.new_cdp_session(page) if profile else None
    def memory(label):
        cdp.send('HeapProfiler.collectGarbage')
        usage = cdp.send('Runtime.getHeapUsage')
        mib = {k: round(usage[k]/1048576, 2) for k in ('usedSize','backingStorageSize')}
        print('Memory in MiB',label,mib,flush=True)
        return mib

    def capture(name):
        page.evaluate('()=>advance(1,50,false)')
        page.screenshot(path=shots/(name+'.jpg'),quality=86,timeout=60000)
        print(name, page.locator('body').inner_text()[:300],flush=True)
        assert not errors, errors
        if profile:
            memory(name)
    def check(text):
        assert text in page.locator('body').inner_text(),page.locator('body').inner_text()
    def press(key):
        page.keyboard.press(key)
    def select(selector):
        page.locator(selector).focus()
        page.keyboard.press('Enter')
    def walk(key,n):
        page.keyboard.down(key)
        frames(n)
        page.keyboard.up(key)
        frames(2)
    page.goto(game)
    page.wait_for_selector('#begin',timeout=15000)
    capture('title')
    select('#begin')
    # Prologue beat 1: the playable montage. Play the first memory, then skip the rest.
    frames(4,500)
    check('The first key')
    capture('montage')
    press('Space')
    frames(12,500)
    check('Two mugs in the rain')
    press('Escape')
    frames(4,500)
    check('You said front row')
    capture('argument')
    # The film runs about 41 seconds; wait for the envelope, the silence, then the portal.
    # The prologue clock can lose one tick while the park is first drawn.
    for _ in range(50):
        if page.locator('#words').inner_text().strip()=='' and 'Maybe' not in page.locator('body').inner_text():
            break
        frames(1,500)
    frames(3,500)
    capture('envelope')
    # About 9 seconds later the Silence has frozen the fountain and the leaves.
    frames(17,500)
    capture('silence')
    for _ in range(40):
        if page.locator('#words').inner_text().strip()=='Alex!':
            break
        frames(1,500)
    capture('portal')
    assert page.locator('#words').inner_text().strip()=='Alex!'
    # Beat 3: the film hands over to the fall through the portal.
    frames(7,500)
    frames(12,500)
    check('Keepsakes')
    check("You said you'd sell it!")
    capture('fall')
    press('Escape')
    frames(9)
    capture('garden')
    page.mouse.move(120,130)
    page.mouse.move(350,195)
    frames(3)
    capture('orbit')
    assert (shots/'orbit.jpg').read_bytes() != (shots/'garden.jpg').read_bytes()
    press('n')
    press('v')
    frames(1)
    check('Single view')
    press('v')
    press('Tab')
    check('Emma')
    press('Tab')
    press('p')
    check('Journey paused')
    select('#reset')
    walk('w',21)
    frames(7)
    check('Back on solid ground')
    press('r')
    walk('a',4)
    walk('w',13)
    frames(16)
    check('Collect the sky lights')
    capture('bridge')
    walk('d',6)
    walk('w',25)
    walk('a',6)
    check('Meet inside the golden gate')
    walk('d',6)
    walk('w',10)
    frames(34)
    capture('world')
    check('Find the apartment memory')
    page.mouse.move(80,40)
    frames(4)
    capture('look')
    # At the dry Hearthvale spawn, a near-horizontal camera used to cut
    # through the terrain, leaving a full-width turquoise strip at the bottom.
    page.mouse.move(420,470)
    press('n')
    page.mouse.move(420,125)
    for view, delta in [('low',0), ('far',800), ('close',-1400)]:
        if delta:
            page.mouse.wheel(0,delta)
            page.wait_for_timeout(90)
        frames(10)
        capture('ground-'+view)
        counts = page.evaluate("""() => {
            // Sample within the frame. The GPU no longer preserves a copy.
            advance(1,50,false);
            const scene=document.querySelector('#world');
            const sample=document.createElement('canvas');
            sample.width=96; sample.height=12;
            const ctx=sample.getContext('2d');
            ctx.drawImage(scene,0,scene.height*.86,scene.width,scene.height*.14,0,0,96,12);
            const rgba=ctx.getImageData(0,0,96,12).data;
            let water=0, grass=0;
            for (let i=0;i<rgba.length;i+=4) {
                const r=rgba[i],g=rgba[i+1],b=rgba[i+2];
                if (g>120 && b>120 && b>r+60) water++;
                if (g>r+12 && g>b+25) grass++;
            }
            return {water,grass};
        }""")
        print('Hearthvale foreground',view,counts)
        assert counts['water'] < 115 and counts['grass'] > 460, (view,counts)
    page.mouse.wheel(0,400)
    press('n')
    walk('w',11)
    frames(5)
    page.reload()
    page.wait_for_selector('#resumeWorld',timeout=10000)
    select('#resumeWorld')
    frames(3)
    check('Choose a save')
    select('[data-id="slot1"]')
    frames(4)
    capture('reload')
    check('Hearthvale')
    press('n')
    walk('w',21)
    press('e')
    frames(3)
    capture('memory')
    check('cake is whole')
    # Use the built-in solo puzzle assist and play through the first ride.
    def skip_scene():
        page.locator('[data-id="skip"]').evaluate('button => button.click()')
        frames(2)
    def open_board(title, opened=None):
        opened = opened or (lambda: title in page.locator('main').inner_text())
        # Walk towards the objective until the puzzle opens, so the route
        # survives changes to the layout and camera. Start with the HUD arrow;
        # keep a direction while the distance shrinks, otherwise try another.
        arrows = {'↑':'w','↓':'s','←':'a','→':'d','↖':'wa','↗':'wd','↙':'sa','↘':'sd'}
        def distance():
            m = re.search(r'(?:Alex|Emma) ([↑↓←→↖↗↙↘]) (\d+) m', page.locator('body').inner_text())
            return (int(m.group(2)), arrows[m.group(1)]) if m else (0, 'w')
        tried, good = [], None
        for _ in range(160):
            press('e')
            frames(1)
            if opened():
                break
            d, hint = distance()
            options = ([good] if good else []) + [hint] + ['w','a','s','d','wa','wd','sa','sd']
            keys = next((k for k in options if k not in tried), hint)
            for k in keys: page.keyboard.down(k)
            frames(3)
            for k in keys: page.keyboard.up(k)
            if distance()[0] < d: tried, good = [], keys
            elif distance()[0] > d or keys != good: tried, good = tried + [keys], (None if keys == good else good)
            if len(tried) >= 9: tried = []
        assert opened(), page.locator('body').inner_text()
    def solve_board(title):
        open_board(title)
        for _ in range(40):
            if title not in page.locator('main').inner_text():
                break
            press('x')
        assert title not in page.locator('main').inner_text()
        frames(2)
    def win_mission(title):
        # Story steps that play as real-time co-op games: in solo, X hands
        # both sides to the companion. Wait for the win, then continue.
        open_board(title, lambda: page.locator('section.panel h2', has_text=title).count() > 0)
        check('Press X and Emma plays both sides')
        press('x')
        for _ in range(60):
            frames(20)
            if page.locator('[data-id="stepwin"]').count():
                break
        assert page.locator('[data-id="stepwin"]').count(), page.locator('main').inner_text()
        page.locator('[data-id="stepwin"]').evaluate('button => button.click()')
        frames(2)
    skip_scene()
    frames(12)
    capture('apartment')
    # At the lowest tilt the old missing front wall left a purple strip
    # beneath both players. The near foreground should stay warm wood.
    page.mouse.move(420,450)
    press('n')
    page.mouse.move(420,12)
    frames(12)
    capture('apartment-low')
    warm = page.evaluate('''() => {
        advance(1,50,false);
        const source = document.querySelector('#world');
        const ctx = document.createElement('canvas').getContext('2d');
        ctx.drawImage(source,0,source.height*.91,source.width,source.height*.08,0,0,80,8);
        const data = ctx.getImageData(0,0,80,8).data;
        let count = 0;
        for(let i=0;i<data.length;i+=4) if(data[i] > data[i+2]+18) count++;
        return count;
    }''')
    assert warm > 430, warm
    page.mouse.move(12,12)
    frames(12)
    capture('apartment-side')
    press('n')
    frames(10)
    walk('a',8)
    walk('w',5)
    solve_board('The Dinner We Missed')
    for _ in range(6):
        press('x')
    walk('d',20)
    walk('w',1)
    solve_board('The Missing Photograph')
    walk('a',3)
    walk('w',14)
    solve_board('The Music Box')
    walk('a',17)
    win_mission('The Impossible Reflection')
    skip_scene()
    frames(5)
    check('Through the music box')
    frames(28)
    capture('keys')
    check('Space to jump')
    check('1 / 12')
    # The space right below the runners must show warm ivory keys, not sky.
    ivory = page.evaluate("""() => {
        advance(1,50,false);
        const scene=document.querySelector('#world');
        const sample=document.createElement('canvas');
        sample.width=64; sample.height=10;
        const ctx=sample.getContext('2d');
        ctx.drawImage(scene,scene.width*.4,scene.height*.79,scene.width*.2,scene.height*.08,0,0,64,10);
        const data=ctx.getImageData(0,0,64,10).data;
        let count=0;
        for(let i=0;i<data.length;i+=4) {
            if(data[i]>170 && data[i]>data[i+2]+20) count++;
        }
        return count;
    }""")
    assert ivory > 400, ivory
    press('Space')
    frames(4)
    capture('jump')
    walk('d',8)
    capture('landing')
    frames(150)
    check('Welcome, gardeners!')
    capture('chapter-two')
    if profile:
        skip_scene()
        cycles = []
        for n in range(5):
            press('Escape')
            check('Journey paused')
            select('[data-id="home"]')
            frames(8)
            check('Explore Open World')
            memory('menu ' + str(n+1))
            select('[data-id="continue"]')
            select('[data-id="slot1"]')
            frames(8)
            assert page.locator('#hud').inner_text().strip()
            cycles.append(memory('restored ' + str(n+1)))
        assert not errors, errors
        for key, tolerance in [('usedSize',3),('backingStorageSize',1)]:
            assert cycles[-1][key] <= cycles[0][key] + tolerance, cycles
    browser.close()
    print('PASS')
