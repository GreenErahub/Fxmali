// -------------------------
// JOURNAL + BALANCE
// -------------------------
let trades = JSON.parse(localStorage.getItem('trades') || "[]");

function renderTrades(){
  const tbody = document.querySelector("#tradeTable tbody");
  if(!tbody) return;
  tbody.innerHTML = "";
  const startBalance = parseFloat(localStorage.getItem("startingBalance") || "1000");
  let cumulative = startBalance;

  trades.forEach((t,i)=>{
    const pnl = ((t.type==="Buy")?(t.exit-t.entry):(t.entry-t.exit))*t.size*100;
    cumulative += pnl;
    const row = document.createElement("tr");
    row.innerHTML = `
      <td>${i+1}</td>
      <td>${t.date}</td>
      <td>${t.symbol}</td>
      <td>${t.type}</td>
      <td>${t.size}</td>
      <td>${t.entry}</td>
      <td>${t.exit}</td>
      <td>${pnl.toFixed(2)}</td>
      <td>${cumulative.toFixed(2)}</td>
      <td>${t.note}</td>
      <td><button class="delete" onclick="deleteTrade(${i})">Del</button></td>
    `;
    tbody.appendChild(row);
  });
}

function addTrade(){
  const date = document.getElementById("tradeDate").value;
  const symbol = document.getElementById("symbol").value.toUpperCase();
  const type = document.getElementById("type").value;
  const size = parseFloat(document.getElementById("size").value);
  const entry = parseFloat(document.getElementById("entry").value);
  const exit = parseFloat(document.getElementById("exit").value);
  const note = document.getElementById("note").value;
  if(!date||!symbol||!size||!entry||!exit){alert("Fill all fields!");return;}
  trades.push({date,symbol,type,size,entry,exit,note});
  localStorage.setItem("trades", JSON.stringify(trades));
  renderTrades();
  document.getElementById("tradeDate").value="";
  document.getElementById("symbol").value="";
  document.getElementById("size").value="";
  document.getElementById("entry").value="";
  document.getElementById("exit").value="";
  document.getElementById("note").value="";
}

function deleteTrade(index){
  if(confirm("Delete this trade?")){
    trades.splice(index,1);
    localStorage.setItem("trades", JSON.stringify(trades));
    renderTrades();
  }
}

renderTrades();

// -------------------------
// CHART
// -------------------------
function drawChartPage(){
  if(!document.getElementById("balanceChart")) return;
  const ctx = document.getElementById("balanceChart").getContext("2d");
  const startBalance = parseFloat(localStorage.getItem("startingBalance") || "1000");
  const labels = trades.map(t=>t.date);
  let cumulative = startBalance;
  const balanceData = trades.map(t=>{
    const pnl = ((t.type==="Buy")?(t.exit-t.entry):(t.entry-t.exit))*t.size*100;
    cumulative += pnl;
    return cumulative;
  });
  const pnlData = trades.map(t=>((t.type==="Buy")?(t.exit-t.entry):(t.entry-t.exit))*t.size*100);

  new Chart(ctx, {
    type: 'line',
    data: {
      labels: labels,
      datasets: [{
        label: 'Cumulative Balance',
        data: balanceData,
        borderColor: '#ffcd00',
        backgroundColor: '#ffcd0050',
        fill: true,
        tension: 0.3
      },{
        label: 'PnL per Trade',
        data: pnlData,
        type: 'bar',
        backgroundColor: pnlData.map(v=>v>=0?'#00bfa5':'#ff4444')
      }]
    },
    options: {
      responsive: true,
      plugins:{
        legend:{labels:{color:'#ffcd00'}}
      },
      scales:{
        x:{ticks:{color:'#e0e0e0'}},
        y:{ticks:{color:'#e0e0e0'}}
      }
    }
  });
}

// -------------------------
// DOM LOAD
// -------------------------
document.addEventListener("DOMContentLoaded",()=>{
  drawChartPage();
});