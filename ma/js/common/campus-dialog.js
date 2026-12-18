/* 校園徵才活動：每年只需更新年份與下方場次。 */
const campusEvents = {
    year: 2027,
    fair: [
        { school: "臺灣大學", date: "3/6(六)", time: "09:30-16:30" },
        { school: "台北大學", date: "3/10(三)", time: "10:00-15:30" },
        { school: "陽明交通大學", date: "3/13(六)", time: "10:00-16:00" },
        { school: "中山大學", date: "3/13(六)", time: "10:00-16:00" },
        { school: "成功大學", date: "3/14(日)", time: "10:00-15:00" },
        { school: "政治大學", date: "3/19(五)", time: "10:00-16:00" },
        { school: "清華大學", date: "3/20(六)", time: "10:00-16:00" },
        { school: "中央大學", date: "3/21(日)", time: "09:30-15:30" },
        
    ],
     
    talk: [
        { school: "臺灣科大", date: "3/8(一)", time: "12:20-13:10" },
        { school: "中正大學", date: "3/9(二)", time: "12:10-13:00" },
        { school: "中央大學", date: "3/11(四)", time: "14:10-15:00" },
        { school: "中山大學", date: "3/12(五)", time: "12:30-13:30" },
        { school: "政治大學", date: "3/12(五)", time: "12:10-13:00" },
        { school: "台灣大學", date: "3/15(一)", time: "12:10-13:00" },
        { school: "清華大學", date: "3/16(二)", time: "13:20-14:10" },
    ],
};

/** 校園徵才彈窗：原生 dialog 負責背景隔離、焦點限制及 Escape 關閉。
 * 場次與年份放在本檔案開頭；外觀放在 home.css「校園徵才彈窗」。 */
(function(){
'use strict';
const dialog=document.getElementById('campus-dialog'),open=document.querySelector('.campus-open');
if(!dialog||!open)return;
const events = campusEvents;
if (events) {
    dialog.querySelector('#campus-title').textContent = `${events.year}校園徵才`;
    [['campus-fair', events.fair], ['campus-talk', events.talk]].forEach(([panelId, entries]) => {
        const tbody = dialog.querySelector(`#${panelId} tbody`);
        tbody.replaceChildren();
        entries.forEach(({ school, date, time }) => {
            const row = document.createElement('tr');
            [school, date, time].forEach(value => {
                const cell = document.createElement('td');
                cell.textContent = value;
                row.appendChild(cell);
            });
            tbody.appendChild(row);
        });
        if (!entries.length) {
            const row = document.createElement('tr');
            const cell = document.createElement('td');
            cell.colSpan = 3;
            cell.textContent = '場次待公布';
            row.appendChild(cell);
            tbody.appendChild(row);
        }
    });
}
const tabs=Array.from(dialog.querySelectorAll('[role="tab"]'));
function select(tab){tabs.forEach(item=>{const active=item===tab;item.setAttribute('aria-selected',String(active));item.tabIndex=active?0:-1;document.getElementById(item.getAttribute('aria-controls')).hidden=!active;});}
open.addEventListener('click',()=>{dialog.showModal();document.body.classList.add('campus-is-open');dialog.querySelector('.campus-close').focus();});
dialog.querySelector('.campus-close').addEventListener('click',()=>dialog.close());
// 僅點擊面板外的遮罩時關閉；內容點擊與拖曳選取不會誤關閉。
let backdropDown=false;
function outside(event){const r=dialog.getBoundingClientRect();return event.clientX<r.left||event.clientX>r.right||event.clientY<r.top||event.clientY>r.bottom;}
dialog.addEventListener('pointerdown',event=>{backdropDown=event.target===dialog&&outside(event);});
dialog.addEventListener('click',event=>{if(backdropDown&&event.target===dialog&&outside(event))dialog.close();backdropDown=false;});
dialog.addEventListener('close',()=>{document.body.classList.remove('campus-is-open');open.focus({preventScroll:true});});
tabs.forEach((tab,index)=>{tab.addEventListener('click',()=>select(tab));tab.addEventListener('keydown',event=>{let next;if(event.key==='ArrowRight')next=(index+1)%tabs.length;else if(event.key==='ArrowLeft')next=(index+tabs.length-1)%tabs.length;else if(event.key==='Home')next=0;else if(event.key==='End')next=tabs.length-1;else return;event.preventDefault();select(tabs[next]);tabs[next].focus();});});
}());
