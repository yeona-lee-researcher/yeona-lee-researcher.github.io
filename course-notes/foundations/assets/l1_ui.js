const lecturePages=[["../study-room/lectures/page-001.webp", "Machine Learning 1 Lecture 1 Victor Veitch 1"], ["../study-room/lectures/page-002.webp", "Supervised Learning 2"], ["../study-room/lectures/page-003.webp", "Supervised Learning Goal: Learn how to predict y from x [Mnist, Wikipedia] 3"], ["../study-room/lectures/page-004.webp", "Goal: Learn how to predict y from x [Imagenet] 4"], ["../study-room/lectures/page-005.webp", "Goal: Learn how to predict y from x Input Prefix x Token Distribution P(y x) Neural Net Next Prompt segmented into word pieces: Probabilities over candidate next tokens in | / LM V: token 0.58 Deep learn ing models x (Transformer) P(y | x) word 0.22 predict the next piece 0.09 s 0.05 learn ing ←subword tokens (word pieces) step 0.03 fθ(x) ... 0.03 Input sequence: x = (x1, x2, . . . , xT ) ∈VT Softmax layer Target y ∈V is a categorical outcome (|V| ≈32k–100k) 5"], ["../study-room/lectures/page-006.webp", "Supervised Learning x are features or covariates y is a real number to be predicted Observe n samples (x1,y1),...,(xn,yn) 6"], ["../study-room/lectures/page-007.webp", "Supervised Learning Use housing prices as a running example x are features or covariates Number of rooms Square feet Zip code Number of bathrooms y is a real number to be predicted The price of a house 7"], ["../study-room/lectures/page-008.webp", "Supervised Learning How do we build a model? Start with a function that takes in x fθ(x) Make loss between prediction fθ(x) and truth y small min distance(y,fθ(x)) ≜min L(y,fθ(x)) θ θ Distance examples Squared Error L(y,ˆy) = (y −ˆy)2 Absolute Error L(y,ˆy) = |y −ˆy| 8"], ["../study-room/lectures/page-009.webp", "Supervised Learning How do we build a model? Start with a function that takes in x fθ(x) Make loss between prediction fθ(x) and truth y small min distance(y,fθ(x)) ≜min L(y,fθ(x)) θ θ On n training examples n 1 X min L(yi,fθ(xi)) θ n i=1 8"], ["../study-room/lectures/page-010.webp", "Supervised Learning Learning a model: n 1 X min L(yi,fθ(xi)) θ n i=1 Make Predictions on a new point x∗: ˆy = fθ(x∗) Evaluate: loss = L(y∗,ˆy). 9"], ["../study-room/lectures/page-011.webp", "Supervised Learning Is there something wrong? 10"], ["../study-room/lectures/page-012.webp", "Supervised Learning Learning a model: n 1 X min L(yi,fθ(xi)) ≜L (θ) θ n i=1 What happens if f is really flexible? f best (xi) = yi θ The objective is L zero. On a test point x∗ f best (x∗) =???? θ 11"], ["../study-room/lectures/page-013.webp", "Supervised Learning Learning a model: n 1 X min L(yi,fθ(xi)) ≜L (θ) θ n i=1 What happens if f is really flexible? f best (xi) = yi θ The objective is L zero. On a test point x∗ f best (x∗) =???? θ 11"], ["../study-room/lectures/page-014.webp", "f best (x∗) =???? θ Predictions: On a xi equals yi On a x∗̸= xi is arbitrary Can be arbitrary! Best one can do without assumptions Overfit to the training data Training data has finite size 12"], ["../study-room/lectures/page-015.webp", "Overfitting vs Underfitting Mbig Msmall f ⇤ 13"], ["../study-room/lectures/page-016.webp", "Overfitting vs Underfitting Get two house price data sets D1, D2 small Mbig ˆfMsmall big 1ˆf2small ˆf2 f ⇤ ˆf1big More later 14"], ["../study-room/lectures/page-017.webp", "Linear Regression 15"], ["../study-room/lectures/page-018.webp", "Linear Regression Model: linear functions fθ(x) = θ ⊤x x: p dimensional vector of features (house age, square feet, number of rooms) y: house price θ: p dimensional regression coefficients 16"], ["../study-room/lectures/page-019.webp", "Linear Regression Model: linear functions fθ(x) = θ ⊤x Distance: Squared Error n 1 X min L(yi,fθ(xi)) θ n i=1 n 1 X min (yi −θ ⊤xi)2 θ n i=1 Intercepts handled by including a column of 1 in x 16"], ["../study-room/lectures/page-020.webp", "Linear Regression: How to Solve Goal: n 1 X min (θ ⊤xi −yi)2 θ n i=1 How do we optimize? Derivative Zero at Critical Point Take derivative and set it to zero! 17"], ["../study-room/lectures/page-021.webp", "Linear Regression: How to Solve Goal: n 1 X min (θ ⊤xi −yi)2 θ n i=1 How do we optimize? Derivative Zero at Critical Point Take derivative and set it to zero! 17"], ["../study-room/lectures/page-022.webp", "Linear Regression: How to Solve Minimize: n 1 X L (θ) = (θ ⊤xi −yi)2 n i=1 Differentiate: n 1 X ∇θ L = ∇θ (θ ⊤xi −yi)2 n i=1 n 1 X = ∇θ(θ ⊤xi −yi)2 n i=1 n 1 X = 2(θ ⊤xi −yi)∇θ(θ ⊤xi −yi) n i=1 n 1 X = 2(θ ⊤xi −yi)xi n i=1 18"], ["../study-room/lectures/page-023.webp", "Linear Regression: How to Solve Minimize: n 1 X L (θ) = (θ ⊤xi −yi)2 n i=1 Differentiate: n 1 X ∇θ L = ∇θ (θ ⊤xi −yi)2 n i=1 n 1 X = ∇θ(θ ⊤xi −yi)2 n i=1 n 1 X = 2(θ ⊤xi −yi)∇θ(θ ⊤xi −yi) n i=1 n 1 X = 2(θ ⊤xi −yi)xi n i=1 18"], ["../study-room/lectures/page-024.webp", "Linear Regression: How to Solve Minimize: n 1 X L (θ) = (θ ⊤xi −yi)2 n i=1 Differentiate: n 1 X ∇θ L = ∇θ (θ ⊤xi −yi)2 n i=1 n 1 X = ∇θ(θ ⊤xi −yi)2 n i=1 n 1 X = 2(θ ⊤xi −yi)∇θ(θ ⊤xi −yi) n i=1 n 1 X = 2(θ ⊤xi −yi)xi n i=1 18"], ["../study-room/lectures/page-025.webp", "Linear Regression: How to Solve Minimize: n 1 X L (θ) = (θ ⊤xi −yi)2 n i=1 Differentiate: n 1 X ∇θ L = ∇θ (θ ⊤xi −yi)2 n i=1 n 1 X = ∇θ(θ ⊤xi −yi)2 n i=1 n 1 X = 2(θ ⊤xi −yi)∇θ(θ ⊤xi −yi) n i=1 n 1 X = 2(θ ⊤xi −yi)xi n i=1 18"], ["../study-room/lectures/page-026.webp", "Linear Regression: How to Solve Minimize: n 1 X L (θ) = (θ ⊤xi −yi)2 n i=1 Set Derivative to Zero: 1 Pn 2(θ ⊤xi −yi)xi = 0 n i=1 = 0 Pni=1(θ ⊤xi −yi)xi = 0 Pni=1(θ ⊤xi)xi − Pni=1 yixi Pn θ) − Pn i=1 xi(x⊤i i=1 yixi = 0 Pn θ − Pn i=1 xix⊤i i=1 yixi = 0 −1 ˆθ = Pn i=1 xix⊤i Pni=1 yixi 19"], ["../study-room/lectures/page-027.webp", "Linear Regression: How to Solve Minimize: n 1 X L (θ) = (θ ⊤xi −yi)2 n i=1 Set Derivative to Zero: 1 Pn 2(θ ⊤xi −yi)xi = 0 n i=1 = 0 Pni=1(θ ⊤xi −yi)xi = 0 Pni=1(θ ⊤xi)xi − Pni=1 yixi Pn θ) − Pn i=1 xi(x⊤i i=1 yixi = 0 Pn θ − Pn i=1 xix⊤i i=1 yixi = 0 −1 ˆθ = Pn i=1 xix⊤i Pni=1 yixi 19"], ["../study-room/lectures/page-028.webp", "Linear Regression: How to Solve Minimize: n 1 X L (θ) = (θ ⊤xi −yi)2 n i=1 Set Derivative to Zero: 1 Pn 2(θ ⊤xi −yi)xi = 0 n i=1 = 0 Pni=1(θ ⊤xi −yi)xi = 0 Pni=1(θ ⊤xi)xi − Pni=1 yixi Pn θ) − Pn i=1 xi(x⊤i i=1 yixi = 0 Pn θ − Pn i=1 xix⊤i i=1 yixi = 0 −1 ˆθ = Pn i=1 xix⊤i Pni=1 yixi 19"], ["../study-room/lectures/page-029.webp", "Linear Regression: How to Solve Minimize: n 1 X L (θ) = (θ ⊤xi −yi)2 n i=1 Set Derivative to Zero: 1 Pn 2(θ ⊤xi −yi)xi = 0 n i=1 = 0 Pni=1(θ ⊤xi −yi)xi = 0 Pni=1(θ ⊤xi)xi − Pni=1 yixi Pn θ) − Pn i=1 xi(x⊤i i=1 yixi = 0 Pn θ − Pn i=1 xix⊤i i=1 yixi = 0 −1 ˆθ = Pn i=1 xix⊤i Pni=1 yixi 19"], ["../study-room/lectures/page-030.webp", "Linear Regression: How to Solve Minimize: n 1 X L (θ) = (θ ⊤xi −yi)2 n i=1 Set Derivative to Zero: 1 Pn 2(θ ⊤xi −yi)xi = 0 n i=1 = 0 Pni=1(θ ⊤xi −yi)xi = 0 Pni=1(θ ⊤xi)xi − Pni=1 yixi Pn θ) − Pn i=1 xi(x⊤i i=1 yixi = 0 Pn θ − Pn i=1 xix⊤i i=1 yixi = 0 −1 ˆθ = Pn i=1 xix⊤i Pni=1 yixi 19"], ["../study-room/lectures/page-031.webp", "Linear Regression: How to Solve Minimize: n 1 X L (θ) = (θ ⊤xi −yi)2 n i=1 Set Derivative to Zero: 1 Pn 2(θ ⊤xi −yi)xi = 0 n i=1 = 0 Pni=1(θ ⊤xi −yi)xi = 0 Pni=1(θ ⊤xi)xi − Pni=1 yixi Pn θ) − Pn i=1 xi(x⊤i i=1 yixi = 0 Pn θ − Pn i=1 xix⊤i i=1 yixi = 0 −1 ˆθ = Pn i=1 xix⊤i Pni=1 yixi 19"], ["../study-room/lectures/page-032.webp", "Rewrite using linear algebra Optimal regression coefficients n  n −1 ˆθ = X xix⊤i X yixi i=1 i=1 Define Matrix X: n × p matrix Each row is a training example Each column is collection of features Vector y: n × 1 vector Labels for each training example 20"], ["../study-room/lectures/page-033.webp", "Rewrite using linear algebra Optimal regression coefficients n  n −1 ˆθ = X xix⊤i X yixi i=1 i=1 Define Matrix X: n × p matrix Each row is a training example Each column is collection of features Vector y: n × 1 vector Labels for each training example 20"], ["../study-room/lectures/page-034.webp", "Rewrite using linear algebra Optimal regression coefficients n  n −1 ˆθ = X xix⊤i X yixi i=1 i=1 With X and y n X xix⊤i = X⊤X i=1 21"], ["../study-room/lectures/page-035.webp", "Rewrite using linear algebra Optimal regression coefficients n  n −1 ˆθ = X xix⊤i X yixi i=1 i=1 With X and y n X yixi = X⊤y i=1 21"], ["../study-room/lectures/page-036.webp", "Rewrite using linear algebra Optimal regression coefficients n  n −1 ˆθ = X xix⊤i X yixi i=1 i=1 With X and y −1 ˆθ = X⊤X X⊤y Can derive directly with matrix calculus! 21"], ["../study-room/lectures/page-037.webp", "Linear Regression: How long does it take? Optimal regression coefficients n  n −1 ˆθ = X xix⊤i X yixi i=1 i=1 O(np2) to compute X⊤X O(p3) for matrix inversion Can be slow if n is very large or if p is large 22"], ["../study-room/lectures/page-038.webp", "Optimization 23"], ["../study-room/lectures/page-039.webp", "Goal: ˆθ = argminθ L (θ) What if no closed form solution? Or closed form is slow? 24"], ["../study-room/lectures/page-040.webp", "Gradient Points in Steepest Direction Local function change along direction u with ∥u∥= 1 L (θ + hu) −L (θ) Du(θ)[L ] = lim h→0 h Assume L is differentiable L (θ) + ∇L (θ)⊤(θ + hu −θ) + o(∥hu∥) −L (θ) Du(θ)[L ] = lim h→0 h ∇L (θ)⊤(hu) + o(h) = h = ∇L (θ)⊤u ∇L (θ) Du(θ)[L ] = ∇L (θ)⊤u maximized when u = ∥∇L (θ)∥ Gradient is steepest ascent direction 25"], ["../study-room/lectures/page-041.webp", "Gradient Points in Steepest Direction Local function change along direction u with ∥u∥= 1 L (θ + hu) −L (θ) Du(θ)[L ] = lim h→0 h Assume L is differentiable L (θ) + ∇L (θ)⊤(θ + hu −θ) + o(∥hu∥) −L (θ) Du(θ)[L ] = lim h→0 h ∇L (θ)⊤(hu) + o(h) = h = ∇L (θ)⊤u ∇L (θ) Du(θ)[L ] = ∇L (θ)⊤u maximized when u = ∥∇L (θ)∥ Gradient is steepest ascent direction 25"], ["../study-room/lectures/page-042.webp", "Another way to optimize Derivative Zero at Critical Point Follow negative gradient 26"], ["../study-room/lectures/page-043.webp", "Another way to optimize Derivative Zero at Critical Point Follow negative gradient 26"], ["../study-room/lectures/page-044.webp", "Gradient Descent 1 Start with initial parameters θ 0 2 Step size or learning rate ρt 3 Update: θ t = θ t−1 −ρt∇θ L (θ t−1) Intuitively minimizes a linear approximation of the function locally 27"], ["../study-room/lectures/page-045.webp", "Gradient Descent Time Complexity n 1 X ∇θ L = 2(θ ⊤xi −yi)xi n i=1 Each gradient computation takes time O(np) May need many steps Slow for large number of training examples 28"], ["../study-room/lectures/page-046.webp", "Linear Regression: How to Solve With Big Data Minimize: n 1 X L (θ) = (yi −θ ⊤xi)2 n i=1 Make a distribution ˆPn n 1 X ˆPn = δ(xi,yi) n i=1 Objective is an expectation n 1 X L (θ) = (yi −θ ⊤xi)2 = E(x,y)∼ˆPn[(y −θ ⊤x)2] n i=1 Maybe we can optimize using samples from ˆPn 29"], ["../study-room/lectures/page-047.webp", "Linear Regression: How to Solve With Big Data Minimize: n 1 X L (θ) = (yi −θ ⊤xi)2 n i=1 Make a distribution ˆPn n 1 X ˆPn = δ(xi,yi) n i=1 Objective is an expectation n 1 X L (θ) = (yi −θ ⊤xi)2 = E(x,y)∼ˆPn[(y −θ ⊤x)2] n i=1 Maybe we can optimize using samples from ˆPn 29"], ["../study-room/lectures/page-048.webp", "Stochastic Optimization All about optimizing functions that are expectations: L (θ) = E(x,y)∼ˆPn[L(y,fθ(x))]. Can differentiate: ∇θ L (θ) = E(x,y)∼ˆPn[∇θ L(y,fθ(x))]. Can get a noisy gradient by sampling from ˆPn: ˆ∇θ L (θ) = ∇θ L(yi,fθ(xi)) where (xi,yi) ∼ˆPn Fast to compute and unbiased: EˆPn[ˆ∇θ L (θ)] = ∇θ L (θ) 30"], ["../study-room/lectures/page-049.webp", "Stochastic Optimization Can we use noisy, unbiased gradients ˆ∇θ L (θ) to optimize? Yes! 1 Start with initial parameters θ 0 2 Step size or learning rate ρt 3 Sample data point (xi,yi) ∼ˆPn 4 Update: θ t = θ t−1 −ρt∇θ L(yi,fθ t−1(xi)) 31"], ["../study-room/lectures/page-050.webp", "Stochastic Optimization Can we use noisy, unbiased gradients ˆ∇θ L (θ) to optimize? Yes! 1 Start with initial parameters θ 0 2 Step size or learning rate ρt 3 Sample data point (xi,yi) ∼ˆPn 4 Update: θ t = θ t−1 −ρt∇θ L(yi,fθ t−1(xi)) 31"], ["../study-room/lectures/page-051.webp", "Stochastic Optimization Can we use noisy, unbiased gradients ˆ∇θ L (θ) to optimize? Yes! 1 Start with initial parameters θ 0 2 Step size or learning rate ρt 3 Sample data point (xi,yi) ∼ˆPn 4 Update: θ t = θ t−1 −ρt∇θ L(yi,fθ t−1(xi)) 31"], ["../study-room/lectures/page-052.webp", "Stochastic Optimization: Why does it work? Need conditions on step sizes Not summable ∞ X ρt = ∞ t=1 Square summable ∞ X ρ2 \u003c ∞ t t=1 Intuition? 32"], ["../study-room/lectures/page-053.webp", "Stochastic Optimization: Why does it work? Need conditions on step sizes Not summable ∞ X ρt = ∞ t=1 Reaches far parameters Square summable ∞ X ρ2 \u003c ∞ t t=1 Controls the noise 33"], ["../study-room/lectures/page-054.webp", "Linear Regression: Stochastic Optimization Objective: n 1 X L (θ) = (yi −θ ⊤xi)2 = E(x,y)∼ˆPn[(y −θ ⊤x)2] n i=1 Gradient: ∇θ L (θ) = E(x,y)∼ˆPn[∇θ(y −θ ⊤x)2] = E(x,y)∼ˆPn[2(θ ⊤x −y)x] Noisy Gradient: ˆ∇θ L (θ) = 2(θ ⊤xi −yi)xi, (xi,yi) ∼ˆPn 34"], ["../study-room/lectures/page-055.webp", "Linear Regression: Stochastic Optimization Objective: n 1 X L (θ) = (yi −θ ⊤xi)2 = E(x,y)∼ˆPn[(y −θ ⊤x)2] n i=1 Gradient: ∇θ L (θ) = E(x,y)∼ˆPn[∇θ(y −θ ⊤x)2] = E(x,y)∼ˆPn[2(θ ⊤x −y)x] Noisy Gradient: ˆ∇θ L (θ) = 2(θ ⊤xi −yi)xi, (xi,yi) ∼ˆPn 34"], ["../study-room/lectures/page-056.webp", "Linear Regression: Stochastic Optimization Objective: n 1 X L (θ) = (yi −θ ⊤xi)2 = E(x,y)∼ˆPn[(y −θ ⊤x)2] n i=1 Gradient: ∇θ L (θ) = E(x,y)∼ˆPn[∇θ(y −θ ⊤x)2] = E(x,y)∼ˆPn[2(θ ⊤x −y)x] Noisy Gradient: ˆ∇θ L (θ) = 2(θ ⊤xi −yi)xi, (xi,yi) ∼ˆPn 34"], ["../study-room/lectures/page-057.webp", "Linear Regression: Stochastic Optimization 1 Start with initial parameters θ 0 2 Step size or learning rate ρt 3 Sample data point (xi,yi) ∼ˆPn 4 Update: ⊤ θ t = θ t−1 −2ρt(θ t−1xi −yi)xi Time complexity per step O(p)! More steps needed due to variance 35"], ["../study-room/lectures/page-058.webp", "Stochastic Optimization Summary One of the key tools in machine learning AI Allows scale to enormous datasets 36"]];
(()=>{
 const pane=document.getElementById('slide-pane');
 if (!pane) return;
 const $=sel=>pane.querySelector(sel);
 const buttons=[...document.querySelectorAll('.open-page')];
 const pick=$('select'),img=$('img'),grid=pane.parentElement;
 const anchor=['','bus','bus','bus','bus','bus','symbols-first','symbols-first','loss','empirical-expand','test-day'];
 const target=n=>anchor[n]||(n<17?'test-day':n<20?'ols':n<26?'derivative':n<30?'solve':n<37?'bus-normal':n===37?'fai-found-complexity':n<44?'bus-direction':n<46?'gd':n<52?'bus-empirical':n<54?'bus-stepsize':n<58?'sgd':'step-lab');
 let active,lastFocus;
 function show(n){
   n=Math.min(58,Math.max(1,n));pick.value=String(n);
   const [src,desc]=lecturePages[n-1];
   img.src=src;img.alt='PDF '+n+'쪽 · '+desc; 
   $('.prev-slide').disabled=n===1;$('.next-slide').disabled=n===58;
   $('.slide-text').textContent='PDF '+n+'쪽';
   $('.slide-jump').textContent='해당 해설로 이동 ↓';
 }
 function close(back){
   pane.hidden=true; grid.classList.remove('paired');pane.classList.remove('zoomed');
   if(active)active.setAttribute('aria-expanded','false');
   if(back&&lastFocus)lastFocus.focus({preventScroll:true});
 }
 buttons.forEach(btn=>btn.addEventListener('click',()=>{
   if(active===btn && !pane.hidden && pick.value===btn.dataset.page){close(true);return}
   if(active)active.setAttribute('aria-expanded','false');
   lastFocus=active=btn;
   pane.hidden=false;pane.classList.remove('zoomed');grid.classList.add('paired');
   btn.setAttribute('aria-expanded','true');show(Number(btn.dataset.page));
   if(matchMedia('(max-width: 940px)').matches)btn.after(pane);
   else{grid.prepend(pane);btn.previousElementSibling.scrollIntoView({block:'start',behavior:'instant'})}
   pick.focus({preventScroll:true});
 }));
 $('.prev-slide').onclick=()=>show(+pick.value-1);
 $('.next-slide').onclick=()=>show(+pick.value+1);
 pick.onchange=()=>show(+pick.value);
 $('.close-slide').onclick=()=>close(true);
 $('.zoom-slide').onclick=()=>{
   const zoom=pane.classList.toggle('zoomed');$('.zoom-slide').setAttribute('aria-label',zoom?'원래 크기로 보기':'원본 크게 보기');
 };
 $('.slide-jump').onclick=()=>{
   const id=target(+pick.value);
   const node=document.getElementById(id);
   if(matchMedia('(max-width: 940px)').matches)close(false);
   pane.classList.remove('zoomed');
   if(node)node.scrollIntoView({block:'start',behavior:'instant'});
 };
 document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!pane.hidden){if(pane.classList.contains('zoomed'))$('.zoom-slide').click();else close(true)}});
 const media=matchMedia('(max-width: 940px)');
 media.addEventListener?.('change',()=>{if(active){if(media.matches) active.after(pane); else grid.prepend(pane)}});
 const count=()=>{document.querySelector('.l1-count').textContent=document.querySelectorAll('.l1-test.solved').length+' / '+document.querySelectorAll('.l1-test').length+' 정답'};
 function number(str){
   const input=str.trim().replace(/[−–]/g,'-').replace(/\s*\/\s*/g,'/');
   if(!/^[+-]?(?:\d+(?:\.\d*)?|\.\d+)(?:\/[+-]?(?:\d+(?:\.\d*)?|\.\d+))?$/.test(input))return NaN;
   const [a,b='1']=input.split('/');return Number(a)/Number(b)
 }
 for(const form of document.querySelectorAll('form.l1-input')){
   const box=form.closest('.l1-test'),msg=box.querySelector('.l1-message');
   const fields=[...form.querySelectorAll('input')];
   form.addEventListener('input',e=>{e.target.removeAttribute('aria-invalid');box.classList.remove('solved');msg.textContent='';count()});
   form.onsubmit=e=>{
    e.preventDefault();
    const invalid=[],wrong=[];
    for(const f of fields){
      const val=number(f.value),label=f.parentElement.textContent;
      const ok=Number.isFinite(val)&&Math.abs(val-Number(f.dataset.value))<1e-8;
      f.setAttribute('aria-invalid',String(!ok));
      if(!Number.isFinite(val))invalid.push(label);else if(!ok)wrong.push(label)
    }
    const solved=!invalid.length&&!wrong.length;
    box.classList.toggle('solved',solved);
    msg.textContent=invalid.length?invalid.join(', ')+' 칸에 숫자나 분수를 입력해 줘. 단위는 빼도 돼.':wrong.length?(wrong.length===1?'한 칸은 맞았어. ':'')+wrong.join(', ')+' 계산을 다시 확인해 봐.': '두 값 모두 맞았어. 왜 그런지 말로 설명해 볼래?';
    if(wrong.length&&!invalid.length)box.querySelector('.l1-hint').open=true;
    count()
   }
 }
 const lab=document.getElementById('loss-demo'),range=document.getElementById('minute-guess');
 const vals=[2,3,7],fmt=v=>String(+v.toFixed(4)), total=(a,p)=>vals.reduce((s,y)=>s+Math.abs(y-a)**p,0);
 const plot=(svg,a,p)=>{
   const X=v=>32+(v-1)*36,Y=v=>146-v*(130/(p===1?14:65));
   const color=p===1?'#2958aa':'#964617';
   const part=(x,y,t,fill='#425679')=>'<text x="'+x+'" y="'+y+'" text-anchor="middle" font-size="12" fill="'+fill+'">'+t+'</text>';
   let raw='';
   for(const val of p===1?[0,5,10,14]:[0,15,30,45,60]){
    raw+='<path d="M32 '+Y(val)+'H284" stroke="#d4deef"/>'+part(14,Y(val)+4,val);
   }
   for(let i=1;i<=8;i++)raw+=part(X(i),166,i);
   const pts=Array.from({length:141},(_,i)=>1+i/20).map(c=>X(c)+','+Y(total(c,p))).join(' ');
   const y=Y(total(a,p));
   raw+='<polyline points="'+pts+'" fill="none" stroke="'+color+'" stroke-width="2.6"/><path d="M'+X(a)+' 146V'+y+'" stroke="'+color+'" stroke-dasharray="4 3"/><circle cx="'+X(a)+'" cy="'+y+'" r="5" fill="'+color+'"/>';
   svg.innerHTML=raw;
 };
 function render(){
   const a=Number(range.value);lab.querySelector('output').textContent=fmt(a)+'분';
   for(const [i,svg] of [...lab.querySelectorAll('svg')].entries()){
    const p=i+1;
    plot(svg,a,p);
    svg.previousElementSibling.textContent=vals.map(y=>fmt(Math.abs(y-a)**p)).join(' + ')+' = '+fmt(total(a,p));
   }
   document.querySelector('#compare-read').textContent='지금 잔차는 '+vals.map(y=>fmt(y-a)).join(', ')+'분이야. '+(a===3?'절대손실의 합이 가장 작아.':a===4?'제곱손실의 합이 가장 작아.':a<3?'시간을 조금 늘려 봐.':a>4?'시간을 조금 줄여 봐.':'3분과 4분 사이에서 두 그래프가 반대로 움직여.');
 }
 lab.querySelectorAll('[data-guess]').forEach(btn=>btn.onclick=()=>{range.value=btn.dataset.guess;render()});
 range.addEventListener('input',render);render();lab.hidden=false;
})();
