let en=false
try{en=localStorage.getItem('tenLanguage')==='en'}catch{}
const englishRules=[
'Choose a color and tap cells. Tap again to erase. Each color must form one connected region with A through F exactly once. Diagonal corners do not connect.',
'Start on any white square. Drag or tap one square at a time. Visit every white square once, then return to the start. Move horizontally or vertically.',
'Tap an empty brick and use the keypad. Each brick equals the sum of the two bricks directly below it.',
'Tap two pictures to pair them. Match every detail after rotation. Tap a paired picture to undo the match.',
'Tap a blank cell, then a digit. Every row, column and outlined box must contain 1 through 9 exactly once.',
'Use 1 through 8 once per row and column. Each clue lists the four digits in the surrounding cells, including repeats.',
'Start at the bottom left. Drag or tap to reach the exit on the bottom edge. Follow the orange tracks without revisiting a cell. Each outside number counts track cells in that row or column.',
'Compare the direction and shade of the arrows. Choose the two letters that replace the question mark.',
'Drag or tap to link matching shapes horizontally or vertically. Paths cannot overlap. Empty cells are allowed. Tap the tip to resume or the starting shape to redraw.',
'Tap Start memorizing and study the nine images. When ready, find them in the larger set in any order.'
]
const dict={
'区域划分':'Letter Regions','简单回路':'Simple Loop','数字金字塔':'Number Pyramid','图像配对':'Picture Pairs','数独':'Sudoku','四方格数字拼图':'Quad Clues','铺火车轨道':'Train Tracks','破译密码':'Arrow Codes','形状连线':'Shape Links','图像记忆':'Picture Memory',
'十格练习册　/　累计通关':'TenGrid · Puzzles solved','继续练习':'Resume','从原题开始':'Start playing','题型目录':'Puzzles','成就导览':'Progress','每类 1 道原题 + 20 道练习':'21 puzzles per category','进度保存在当前浏览器。':'Progress is saved in this browser.','当前无法长期保存。':' Storage unavailable for this session.',
'初次通关':'First win','十项全能':'All-rounder','单项满贯':'Category master','半程达人':'Halfway there','全题制霸':'All puzzles solved','已解锁':'Unlocked','未解锁':'Locked','已完成':'Solved','进行中':'In progress','已跳过':'Skipped',
'可提前解锁任意题目':'Unlock any puzzle at any time','可以自由选题，之前的进度会保留。':'Your progress on other puzzles will be saved.','取消':'Cancel','解锁并开始':'Unlock and play','练习库':'Library','练习':'Practice','原题':'Original','原':'01','跳过':'Skip','撤销':'Undo','重做':'Redo','重来':'Reset','检查答案':'Check','上一题':'Previous','下一题':'Next','查看答案':'Show answer','参考答案':'Solution','返回棋盘':'Back to puzzle',
'清空这次作答并重新计时？历史成绩会保留。':'Clear this attempt and reset the timer? Past results will be kept.','再看看箭头的方向和颜色。':'Check the arrow direction and shade again.','还没完成，请核对规则和已填内容。':'Not solved yet. Check your moves against the rules.','本题型全部通关！':'Category complete!','答对了！':'Correct!','用时':'Time','回顾':'Review','首字母对应方向，第二个字母对应深浅。':'The first letter gives the direction and the second gives the shade.',
'开始记忆':'Start memorizing','记好了，开始回忆':'Ready to recall','格 · 最后点起点闭合':'cells · Tap the start to close the loop','入口在左下角 · 出口在底行倒数第二格':'Enter at bottom left. Exit one cell to the left of the bottom right corner.','对已连接':'pairs connected','已选':'Selected','点重来可再练习':'Tap Reset to try again','通关记录':'Wins','次':'','最快':'Best','看过答案':'Answer viewed','题':'puzzles','！':'!'
}
const pattern=new RegExp(Object.keys(dict).sort((a,b)=>b.length-a.length).join('|').replace('+','[+]'),'g')
function tr(s){
 if(!en)return s
 return s.replace(/提前解锁第 (\d+) 题？/g,'Unlock puzzle $1 now?').replace(/已完成 (\d+) \/ 210/g,'Solved $1 / 210').replace(/(\d+ \/ 21) 已完成/g,'$1 solved').replace(pattern,k=>dict[k])
}
function headerLang(){
 document.documentElement.lang=en?'en':'zh-CN'
 document.title=en?'TenGrid · Puzzle Book':'十格 · 益智练习册'
 $('brand').textContent=en?'✤ TenGrid':'✤ 十格'
 $('homeNav').textContent=tr('题型目录')
 $('mapNav').textContent=tr('成就导览')
 $('language').textContent=en?'中文':'English'
}
function switchLang(){
 let top=window.scrollY,expanded=$('records')?.open
 en=!en
 try{localStorage.setItem('tenLanguage',en?'en':'zh')}catch{}
 headerLang()
 if(o){drawGame();$('records').open=expanded}else route()
 window.scrollTo(0,top)
}
