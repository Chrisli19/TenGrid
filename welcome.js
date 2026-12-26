const welcome=$('welcome')
const mascot=`<svg viewBox="0 0 200 108" aria-hidden="true">
<ellipse cx="100" cy="98" rx="48" ry="5" fill="#b5dcb9"/>
<g stroke="#183f38" stroke-width="4" stroke-linecap="round" fill="none">
<path d="M87 77l-6 17h-9m41-17 6 17h9"/>
<g class="lift">
<path d="M65 65Q40 78 31 40M135 65Q160 78 169 40"/>
<g id="weight" transform="rotate(-18 31 36)"><path d="M12 36h38" stroke-width="6"/><g fill="#398776" stroke-width="3"><rect x="12" y="23" width="11" height="26" rx="4"/><rect x="39" y="23" width="11" height="26" rx="4"/></g></g>
<use href="#weight" transform="translate(200 0) scale(-1 1)"/>
<path d="M100 19Q82 5 71 25Q54 27 58 45Q46 60 62 71Q67 89 85 82Q96 90 104 83Q124 91 131 76Q151 71 141 51Q148 30 128 27Q120 9 100 19Z" fill="#ffa89a" stroke-width="3.5"/>
<path d="M100 19q-7 9 2 16M71 25q0 10 10 10m47-8q-2 9-10 9M60 68q9-5 14 3m63-5q-8-4-12 3" stroke-width="2.8"/>
<path d="M57 41Q100 33 143 41v10q-43-7-86 0Z" fill="#ffdf80" stroke-width="2.7"/>
<path d="M84 56v5m32-5v5m-24 6q8 10 16 0"/>
</g><path d="M47 9v9m-5-5h10m98 1v10m-5-5h10M18 71v10m-5-5h10m158 0v10m-5-5h10" stroke="#e69a27" stroke-width="3"/></g></svg>`
function greet(){
 const items=en?['When you can’t stop scrolling through short videos','Before work or study, for a mental warm-up','When your attention drifts or you feel foggy','On your commute, while waiting or during a break']:['刷短视频停不下来时','工作学习前，大脑需要热身时','注意力涣散、思维迟钝时','通勤、等人或想打发碎片时间时']
 welcome.innerHTML=`<div class="top"><b>✤ ${en?'TenGrid':'十格'}</b><button onclick="toggleWelcome()">${en?'中文':'English'}</button><button class="close" aria-label="${en?'Close':'关闭'}" onclick="welcome.close()">×</button></div>
 <div class="intro" tabindex="0" autofocus><div class="heroArt">${mascot}<h1 id="greeting">${en?'Give your prefrontal cortex a workout!':'给你的前额叶做个健身操！'}</h1></div>
 <p>${en?'Your brain needs exercise just like your body. Inspired by neuroplasticity, these puzzles use logic, spatial reasoning and strategic planning to engage your prefrontal cortex and help you practise focus, memory, decision-making and self-control.':'身体需要运动，大脑也需要训练。基于神经可塑性原理，这系列益智小游戏通过逻辑推理、空间思维和策略规划，锻炼前额叶相关功能，帮助提升专注力、记忆力、决策能力和自我控制力。'}</p>
 <h3>${en?'When’s a good time to play?':'什么时候适合玩？'}</h3>
 <ul>${items.map((x,i)=>'<li><span aria-hidden="true">'+['📱','☕','💭','🚇'][i]+'</span>'+x+'</li>').join('')}</ul>
 <p class="minutes">${en?'<b>10–15 minutes a day.</b> Trade passive scrolling for active thinking. Give yourself time to focus, be patient and think deeply.':'<b>每天 10–15 分钟</b>，用主动思考代替被动的信息接收，让大脑重新习惯专注、耐心和深度思考。'}</p>
 <p><b>${en?'Make your phone a place to train your attention instead of losing it.':'与其让手机消耗你的注意力，不如用它给大脑做一次健身。'}</b></p>
 <p class="note">${en?'Cognitive training aims to improve specific mental skills. It does not medically repair brain tissue.':'认知训练旨在改善相关脑功能，并非医学意义上的脑组织修复。'}</p></div>
 <footer><button class="primary" onclick="welcome.close()">${en?'Let’s get started':'让我们开始吧'}　→</button></footer>`
}
function toggleWelcome(){
 en=!en
 try{localStorage.setItem('tenLanguage',en?'en':'zh')}catch{}
 headerLang();greet()
}
welcome.onclose=route
greet()
welcome.showModal()
