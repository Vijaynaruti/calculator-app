/*const input=document.getElementById('inputBox');
const buttons=document.querySelectorAll('button');


let str='';

for(let i=0; i < buttons.length; i++){
    let buttonsElement=buttons?.[i];
    buttonsElement.addEventListener('click',(e)=>{
        console.log(e.innerHTML);
        input.value=e.innerHTML;
     let innerHTML=e.target.innerHTML;
     if(innerHTML==='AC'){
        str= '';
      

     }
     else if(innerHTML==='DEL'){
       str=str.substring(0,str.length-1);
     }
     else if(innerHTML=== "="){
        str=eval(str);
       


     }
     else{
        str +=e.target.innerHTML;
      
        
     }
       input.value=str;
     
     
     
       
        
    });
} */


// safe, readable calculator script

const input = document.getElementById('inputBox'); // matches HTML id
const buttons = document.querySelectorAll('button');


let expr = ""; // expression string

const isOperator = ch => ["+", "-", "*", "/", "%"].includes(ch);

// show current expression or '0'
function updateDisplay() {
  input.value = expr || "0";
}

// evaluate expression safely
function evaluateExpression(s) {
  try {
    // Replace percentage usage if any (we handle % button separately)
    // Use Function instead of eval for slightly safer evaluation
    // (still only okay here because user input is local)
    // disallow trailing operator
    if (s === "") return "";
    const last = s[s.length - 1];
    if (isOperator(last) || last === ".") return "Error";
    // Create a Function to evaluate numeric expression
    // eslint-disable-next-line no-new-func
    const result = Function(`return (${s})`)();
    if (result === Infinity || result === -Infinity || Number.isNaN(result)) return "Error";
    return String(result);
  } catch (err) {
    return "Error";
  }
}

// helper: last char
function lastChar(str) {
  return str.charAt(str.length - 1);
}

buttons.forEach(button => {
  button.addEventListener('click', (e) => {
    const val = e.target.innerText.trim();

    if (val === "AC") {
      expr = "";
      updateDisplay();
      return;
    }

    if (val === "DEL") {
      expr = expr.slice(0, -1);
      updateDisplay();
      return;
    }

    if (val === "=") {
      const res = evaluateExpression(expr);
      if (res === "Error") {
        input.value = "Error";
        expr = "";
      } else {
        expr = res;
        updateDisplay();
      }
      return;
    }

    if (val === "%") {
      // percent: treat current expression as a single number and divide by 100
      // if expression is something like "50+25", try evaluate first then divide
      const evaluated = evaluateExpression(expr);
      if (evaluated === "Error" || evaluated === "") return;
      expr = String(Number(evaluated) / 100);
      updateDisplay();
      return;
    }

    // handle dot: prevent multiple dots in the current number segment
    if (val === ".") {
      // find last number segment after last operator
      const lastOpIndex = Math.max(
        expr.lastIndexOf("+"),
        expr.lastIndexOf("-"),
        expr.lastIndexOf("*"),
        expr.lastIndexOf("/"),
        expr.lastIndexOf("%")
      );
      const lastNumber = expr.slice(lastOpIndex + 1);
      if (lastNumber.includes(".")) {
        return; // ignore second dot
      }
      // if last char is empty or operator, prepend 0
      if (expr === "" || isOperator(lastChar(expr))) {
        expr += "0.";
      } else {
        expr += ".";
      }
      updateDisplay();
      return;
    }

    // handle operators: replace last operator if user presses another operator
    if (isOperator(val)) {
      if (expr === "" && val !== "-") {
        // don't allow operators at start except minus (for negative)
        return;
      }
      if (isOperator(lastChar(expr))) {
        // replace last operator with new one
        expr = expr.slice(0, -1) + val;
      } else {
        expr += val;
      }
      updateDisplay();
      return;
    }

    // numeric input (including "00")
    if (/^\d+$/.test(val)) {
      // avoid leading zeros like "0002" — allow "0" and "00" only if meaningful
      if (expr === "0") {
        // replace single zero with new digit unless it's "0" being appended
        expr = val === "0" ? "0" : val;
      } else {
        expr += val;
      }
      updateDisplay();
      return;
    }
  });
});

// init display
updateDisplay();
