function breakdown(total,days){total=Number(total)||50000;days=Number(days)||3;const stay=Math.round(total*0.35);const food=Math.round(total*0.25);const transport=Math.round(total*0.18);const activities=Math.round(total*0.15);const misc=total-stay-food-transport-activities;return{total,perDay:Math.round(total/days),stay,food,transport,activities,misc};}
function tier(b){return b<15000?'Backpacker':b<50000?'Comfort':b<120000?'Premium':'Luxury';}
module.exports={breakdown,tier};
