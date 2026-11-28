var pe=globalThis,ue=pe.ShadowRoot&&(pe.ShadyCSS===void 0||pe.ShadyCSS.nativeShadow)&&"adoptedStyleSheets"in Document.prototype&&"replace"in CSSStyleSheet.prototype,ke=Symbol(),Ve=new WeakMap,G=class{constructor(i,e,t){if(this._$cssResult$=!0,t!==ke)throw Error("CSSResult is not constructable. Use `unsafeCSS` or `css` instead.");this.cssText=i,this.t=e}get styleSheet(){let i=this.o,e=this.t;if(ue&&i===void 0){let t=e!==void 0&&e.length===1;t&&(i=Ve.get(e)),i===void 0&&((this.o=i=new CSSStyleSheet).replaceSync(this.cssText),t&&Ve.set(e,i))}return i}toString(){return this.cssText}},qe=o=>new G(typeof o=="string"?o:o+"",void 0,ke),M=(o,...i)=>{let e=o.length===1?o[0]:i.reduce((t,s,n)=>t+(r=>{if(r._$cssResult$===!0)return r.cssText;if(typeof r=="number")return r;throw Error("Value passed to 'css' function must be a 'css' function result: "+r+". Use 'unsafeCSS' to pass non-literal values, but take care to ensure page security.")})(s)+o[n+1],o[0]);return new G(e,o,ke)},Be=(o,i)=>{if(ue)o.adoptedStyleSheets=i.map(e=>e instanceof CSSStyleSheet?e:e.styleSheet);else for(let e of i){let t=document.createElement("style"),s=pe.litNonce;s!==void 0&&t.setAttribute("nonce",s),t.textContent=e.cssText,o.appendChild(t)}},Ee=ue?o=>o:o=>o instanceof CSSStyleSheet?(i=>{let e="";for(let t of i.cssRules)e+=t.cssText;return qe(e)})(o):o;var{is:gt,defineProperty:vt,getOwnPropertyDescriptor:bt,getOwnPropertyNames:yt,getOwnPropertySymbols:wt,getPrototypeOf:xt}=Object,me=globalThis,We=me.trustedTypes,$t=We?We.emptyScript:"",kt=me.reactiveElementPolyfillSupport,J=(o,i)=>o,Ce={toAttribute(o,i){switch(i){case Boolean:o=o?$t:null;break;case Object:case Array:o=o==null?o:JSON.stringify(o)}return o},fromAttribute(o,i){let e=o;switch(i){case Boolean:e=o!==null;break;case Number:e=o===null?null:Number(o);break;case Object:case Array:try{e=JSON.parse(o)}catch{e=null}}return e}},Ge=(o,i)=>!gt(o,i),Ye={attribute:!0,type:String,converter:Ce,reflect:!1,useDefault:!1,hasChanged:Ge};Symbol.metadata??=Symbol("metadata"),me.litPropertyMetadata??=new WeakMap;var L=class extends HTMLElement{static addInitializer(i){this._$Ei(),(this.l??=[]).push(i)}static get observedAttributes(){return this.finalize(),this._$Eh&&[...this._$Eh.keys()]}static createProperty(i,e=Ye){if(e.state&&(e.attribute=!1),this._$Ei(),this.prototype.hasOwnProperty(i)&&((e=Object.create(e)).wrapped=!0),this.elementProperties.set(i,e),!e.noAccessor){let t=Symbol(),s=this.getPropertyDescriptor(i,t,e);s!==void 0&&vt(this.prototype,i,s)}}static getPropertyDescriptor(i,e,t){let{get:s,set:n}=bt(this.prototype,i)??{get(){return this[e]},set(r){this[e]=r}};return{get:s,set(r){let l=s?.call(this);n?.call(this,r),this.requestUpdate(i,l,t)},configurable:!0,enumerable:!0}}static getPropertyOptions(i){return this.elementProperties.get(i)??Ye}static _$Ei(){if(this.hasOwnProperty(J("elementProperties")))return;let i=xt(this);i.finalize(),i.l!==void 0&&(this.l=[...i.l]),this.elementProperties=new Map(i.elementProperties)}static finalize(){if(this.hasOwnProperty(J("finalized")))return;if(this.finalized=!0,this._$Ei(),this.hasOwnProperty(J("properties"))){let e=this.properties,t=[...yt(e),...wt(e)];for(let s of t)this.createProperty(s,e[s])}let i=this[Symbol.metadata];if(i!==null){let e=litPropertyMetadata.get(i);if(e!==void 0)for(let[t,s]of e)this.elementProperties.set(t,s)}this._$Eh=new Map;for(let[e,t]of this.elementProperties){let s=this._$Eu(e,t);s!==void 0&&this._$Eh.set(s,e)}this.elementStyles=this.finalizeStyles(this.styles)}static finalizeStyles(i){let e=[];if(Array.isArray(i)){let t=new Set(i.flat(1/0).reverse());for(let s of t)e.unshift(Ee(s))}else i!==void 0&&e.push(Ee(i));return e}static _$Eu(i,e){let t=e.attribute;return t===!1?void 0:typeof t=="string"?t:typeof i=="string"?i.toLowerCase():void 0}constructor(){super(),this._$Ep=void 0,this.isUpdatePending=!1,this.hasUpdated=!1,this._$Em=null,this._$Ev()}_$Ev(){this._$ES=new Promise(i=>this.enableUpdating=i),this._$AL=new Map,this._$E_(),this.requestUpdate(),this.constructor.l?.forEach(i=>i(this))}addController(i){(this._$EO??=new Set).add(i),this.renderRoot!==void 0&&this.isConnected&&i.hostConnected?.()}removeController(i){this._$EO?.delete(i)}_$E_(){let i=new Map,e=this.constructor.elementProperties;for(let t of e.keys())this.hasOwnProperty(t)&&(i.set(t,this[t]),delete this[t]);i.size>0&&(this._$Ep=i)}createRenderRoot(){let i=this.shadowRoot??this.attachShadow(this.constructor.shadowRootOptions);return Be(i,this.constructor.elementStyles),i}connectedCallback(){this.renderRoot??=this.createRenderRoot(),this.enableUpdating(!0),this._$EO?.forEach(i=>i.hostConnected?.())}enableUpdating(i){}disconnectedCallback(){this._$EO?.forEach(i=>i.hostDisconnected?.())}attributeChangedCallback(i,e,t){this._$AK(i,t)}_$ET(i,e){let t=this.constructor.elementProperties.get(i),s=this.constructor._$Eu(i,t);if(s!==void 0&&t.reflect===!0){let n=(t.converter?.toAttribute!==void 0?t.converter:Ce).toAttribute(e,t.type);this._$Em=i,n==null?this.removeAttribute(s):this.setAttribute(s,n),this._$Em=null}}_$AK(i,e){let t=this.constructor,s=t._$Eh.get(i);if(s!==void 0&&this._$Em!==s){let n=t.getPropertyOptions(s),r=typeof n.converter=="function"?{fromAttribute:n.converter}:n.converter?.fromAttribute!==void 0?n.converter:Ce;this._$Em=s;let l=r.fromAttribute(e,n.type);this[s]=l??this._$Ej?.get(s)??l,this._$Em=null}}requestUpdate(i,e,t,s=!1,n){if(i!==void 0){let r=this.constructor;if(s===!1&&(n=this[i]),t??=r.getPropertyOptions(i),!((t.hasChanged??Ge)(n,e)||t.useDefault&&t.reflect&&n===this._$Ej?.get(i)&&!this.hasAttribute(r._$Eu(i,t))))return;this.C(i,e,t)}this.isUpdatePending===!1&&(this._$ES=this._$EP())}C(i,e,{useDefault:t,reflect:s,wrapped:n},r){t&&!(this._$Ej??=new Map).has(i)&&(this._$Ej.set(i,r??e??this[i]),n!==!0||r!==void 0)||(this._$AL.has(i)||(this.hasUpdated||t||(e=void 0),this._$AL.set(i,e)),s===!0&&this._$Em!==i&&(this._$Eq??=new Set).add(i))}async _$EP(){this.isUpdatePending=!0;try{await this._$ES}catch(e){Promise.reject(e)}let i=this.scheduleUpdate();return i!=null&&await i,!this.isUpdatePending}scheduleUpdate(){return this.performUpdate()}performUpdate(){if(!this.isUpdatePending)return;if(!this.hasUpdated){if(this.renderRoot??=this.createRenderRoot(),this._$Ep){for(let[s,n]of this._$Ep)this[s]=n;this._$Ep=void 0}let t=this.constructor.elementProperties;if(t.size>0)for(let[s,n]of t){let{wrapped:r}=n,l=this[s];r!==!0||this._$AL.has(s)||l===void 0||this.C(s,void 0,n,l)}}let i=!1,e=this._$AL;try{i=this.shouldUpdate(e),i?(this.willUpdate(e),this._$EO?.forEach(t=>t.hostUpdate?.()),this.update(e)):this._$EM()}catch(t){throw i=!1,this._$EM(),t}i&&this._$AE(e)}willUpdate(i){}_$AE(i){this._$EO?.forEach(e=>e.hostUpdated?.()),this.hasUpdated||(this.hasUpdated=!0,this.firstUpdated(i)),this.updated(i)}_$EM(){this._$AL=new Map,this.isUpdatePending=!1}get updateComplete(){return this.getUpdateComplete()}getUpdateComplete(){return this._$ES}shouldUpdate(i){return!0}update(i){this._$Eq&&=this._$Eq.forEach(e=>this._$ET(e,this[e])),this._$EM()}updated(i){}firstUpdated(i){}};L.elementStyles=[],L.shadowRootOptions={mode:"open"},L[J("elementProperties")]=new Map,L[J("finalized")]=new Map,kt?.({ReactiveElement:L}),(me.reactiveElementVersions??=[]).push("2.1.2");var Ie=globalThis,Je=o=>o,fe=Ie.trustedTypes,Ze=fe?fe.createPolicy("lit-html",{createHTML:o=>o}):void 0,st="$lit$",D=`lit$${Math.random().toFixed(9).slice(2)}$`,nt="?"+D,Et=`<${nt}>`,F=document,X=()=>F.createComment(""),Q=o=>o===null||typeof o!="object"&&typeof o!="function",Le=Array.isArray,Ct=o=>Le(o)||typeof o?.[Symbol.iterator]=="function",Se=`[ 	
\f\r]`,Z=/<(?:(!--|\/[^a-zA-Z])|(\/?[a-zA-Z][^>\s]*)|(\/?$))/g,Xe=/-->/g,Qe=/>/g,N=RegExp(`>|${Se}(?:([^\\s"'>=/]+)(${Se}*=${Se}*(?:[^ 	
\f\r"'\`<>=]|("|')|))|$)`,"g"),et=/'/g,tt=/"/g,rt=/^(?:script|style|textarea|title)$/i,Oe=o=>(i,...e)=>({_$litType$:o,strings:i,values:e}),d=Oe(1),ti=Oe(2),ii=Oe(3),j=Symbol.for("lit-noChange"),m=Symbol.for("lit-nothing"),it=new WeakMap,U=F.createTreeWalker(F,129);function ot(o,i){if(!Le(o)||!o.hasOwnProperty("raw"))throw Error("invalid template strings array");return Ze!==void 0?Ze.createHTML(i):i}var St=(o,i)=>{let e=o.length-1,t=[],s,n=i===2?"<svg>":i===3?"<math>":"",r=Z;for(let l=0;l<e;l++){let a=o[l],c,p,h=-1,_=0;for(;_<a.length&&(r.lastIndex=_,p=r.exec(a),p!==null);)_=r.lastIndex,r===Z?p[1]==="!--"?r=Xe:p[1]!==void 0?r=Qe:p[2]!==void 0?(rt.test(p[2])&&(s=RegExp("</"+p[2],"g")),r=N):p[3]!==void 0&&(r=N):r===N?p[0]===">"?(r=s??Z,h=-1):p[1]===void 0?h=-2:(h=r.lastIndex-p[2].length,c=p[1],r=p[3]===void 0?N:p[3]==='"'?tt:et):r===tt||r===et?r=N:r===Xe||r===Qe?r=Z:(r=N,s=void 0);let v=r===N&&o[l+1].startsWith("/>")?" ":"";n+=r===Z?a+Et:h>=0?(t.push(c),a.slice(0,h)+st+a.slice(h)+D+v):a+D+(h===-2?l:v)}return[ot(o,n+(o[e]||"<?>")+(i===2?"</svg>":i===3?"</math>":"")),t]},ee=class o{constructor({strings:i,_$litType$:e},t){let s;this.parts=[];let n=0,r=0,l=i.length-1,a=this.parts,[c,p]=St(i,e);if(this.el=o.createElement(c,t),U.currentNode=this.el.content,e===2||e===3){let h=this.el.content.firstChild;h.replaceWith(...h.childNodes)}for(;(s=U.nextNode())!==null&&a.length<l;){if(s.nodeType===1){if(s.hasAttributes())for(let h of s.getAttributeNames())if(h.endsWith(st)){let _=p[r++],v=s.getAttribute(h).split(D),u=/([.?@])?(.*)/.exec(_);a.push({type:1,index:n,name:u[2],strings:v,ctor:u[1]==="."?Pe:u[1]==="?"?Me:u[1]==="@"?Ae:W}),s.removeAttribute(h)}else h.startsWith(D)&&(a.push({type:6,index:n}),s.removeAttribute(h));if(rt.test(s.tagName)){let h=s.textContent.split(D),_=h.length-1;if(_>0){s.textContent=fe?fe.emptyScript:"";for(let v=0;v<_;v++)s.append(h[v],X()),U.nextNode(),a.push({type:2,index:++n});s.append(h[_],X())}}}else if(s.nodeType===8)if(s.data===nt)a.push({type:2,index:n});else{let h=-1;for(;(h=s.data.indexOf(D,h+1))!==-1;)a.push({type:7,index:n}),h+=D.length-1}n++}}static createElement(i,e){let t=F.createElement("template");return t.innerHTML=i,t}};function B(o,i,e=o,t){if(i===j)return i;let s=t!==void 0?e._$Co?.[t]:e._$Cl,n=Q(i)?void 0:i._$litDirective$;return s?.constructor!==n&&(s?._$AO?.(!1),n===void 0?s=void 0:(s=new n(o),s._$AT(o,e,t)),t!==void 0?(e._$Co??=[])[t]=s:e._$Cl=s),s!==void 0&&(i=B(o,s._$AS(o,i.values),s,t)),i}var Te=class{constructor(i,e){this._$AV=[],this._$AN=void 0,this._$AD=i,this._$AM=e}get parentNode(){return this._$AM.parentNode}get _$AU(){return this._$AM._$AU}u(i){let{el:{content:e},parts:t}=this._$AD,s=(i?.creationScope??F).importNode(e,!0);U.currentNode=s;let n=U.nextNode(),r=0,l=0,a=t[0];for(;a!==void 0;){if(r===a.index){let c;a.type===2?c=new te(n,n.nextSibling,this,i):a.type===1?c=new a.ctor(n,a.name,a.strings,this,i):a.type===6&&(c=new Re(n,this,i)),this._$AV.push(c),a=t[++l]}r!==a?.index&&(n=U.nextNode(),r++)}return U.currentNode=F,s}p(i){let e=0;for(let t of this._$AV)t!==void 0&&(t.strings!==void 0?(t._$AI(i,t,e),e+=t.strings.length-2):t._$AI(i[e])),e++}},te=class o{get _$AU(){return this._$AM?._$AU??this._$Cv}constructor(i,e,t,s){this.type=2,this._$AH=m,this._$AN=void 0,this._$AA=i,this._$AB=e,this._$AM=t,this.options=s,this._$Cv=s?.isConnected??!0}get parentNode(){let i=this._$AA.parentNode,e=this._$AM;return e!==void 0&&i?.nodeType===11&&(i=e.parentNode),i}get startNode(){return this._$AA}get endNode(){return this._$AB}_$AI(i,e=this){i=B(this,i,e),Q(i)?i===m||i==null||i===""?(this._$AH!==m&&this._$AR(),this._$AH=m):i!==this._$AH&&i!==j&&this._(i):i._$litType$!==void 0?this.$(i):i.nodeType!==void 0?this.T(i):Ct(i)?this.k(i):this._(i)}O(i){return this._$AA.parentNode.insertBefore(i,this._$AB)}T(i){this._$AH!==i&&(this._$AR(),this._$AH=this.O(i))}_(i){this._$AH!==m&&Q(this._$AH)?this._$AA.nextSibling.data=i:this.T(F.createTextNode(i)),this._$AH=i}$(i){let{values:e,_$litType$:t}=i,s=typeof t=="number"?this._$AC(i):(t.el===void 0&&(t.el=ee.createElement(ot(t.h,t.h[0]),this.options)),t);if(this._$AH?._$AD===s)this._$AH.p(e);else{let n=new Te(s,this),r=n.u(this.options);n.p(e),this.T(r),this._$AH=n}}_$AC(i){let e=it.get(i.strings);return e===void 0&&it.set(i.strings,e=new ee(i)),e}k(i){Le(this._$AH)||(this._$AH=[],this._$AR());let e=this._$AH,t,s=0;for(let n of i)s===e.length?e.push(t=new o(this.O(X()),this.O(X()),this,this.options)):t=e[s],t._$AI(n),s++;s<e.length&&(this._$AR(t&&t._$AB.nextSibling,s),e.length=s)}_$AR(i=this._$AA.nextSibling,e){for(this._$AP?.(!1,!0,e);i!==this._$AB;){let t=Je(i).nextSibling;Je(i).remove(),i=t}}setConnected(i){this._$AM===void 0&&(this._$Cv=i,this._$AP?.(i))}},W=class{get tagName(){return this.element.tagName}get _$AU(){return this._$AM._$AU}constructor(i,e,t,s,n){this.type=1,this._$AH=m,this._$AN=void 0,this.element=i,this.name=e,this._$AM=s,this.options=n,t.length>2||t[0]!==""||t[1]!==""?(this._$AH=Array(t.length-1).fill(new String),this.strings=t):this._$AH=m}_$AI(i,e=this,t,s){let n=this.strings,r=!1;if(n===void 0)i=B(this,i,e,0),r=!Q(i)||i!==this._$AH&&i!==j,r&&(this._$AH=i);else{let l=i,a,c;for(i=n[0],a=0;a<n.length-1;a++)c=B(this,l[t+a],e,a),c===j&&(c=this._$AH[a]),r||=!Q(c)||c!==this._$AH[a],c===m?i=m:i!==m&&(i+=(c??"")+n[a+1]),this._$AH[a]=c}r&&!s&&this.j(i)}j(i){i===m?this.element.removeAttribute(this.name):this.element.setAttribute(this.name,i??"")}},Pe=class extends W{constructor(){super(...arguments),this.type=3}j(i){this.element[this.name]=i===m?void 0:i}},Me=class extends W{constructor(){super(...arguments),this.type=4}j(i){this.element.toggleAttribute(this.name,!!i&&i!==m)}},Ae=class extends W{constructor(i,e,t,s,n){super(i,e,t,s,n),this.type=5}_$AI(i,e=this){if((i=B(this,i,e,0)??m)===j)return;let t=this._$AH,s=i===m&&t!==m||i.capture!==t.capture||i.once!==t.once||i.passive!==t.passive,n=i!==m&&(t===m||s);s&&this.element.removeEventListener(this.name,this,t),n&&this.element.addEventListener(this.name,this,i),this._$AH=i}handleEvent(i){typeof this._$AH=="function"?this._$AH.call(this.options?.host??this.element,i):this._$AH.handleEvent(i)}},Re=class{constructor(i,e,t){this.element=i,this.type=6,this._$AN=void 0,this._$AM=e,this.options=t}get _$AU(){return this._$AM._$AU}_$AI(i){B(this,i)}};var Tt=Ie.litHtmlPolyfillSupport;Tt?.(ee,te),(Ie.litHtmlVersions??=[]).push("3.3.3");var at=(o,i,e)=>{let t=e?.renderBefore??i,s=t._$litPart$;if(s===void 0){let n=e?.renderBefore??null;t._$litPart$=s=new te(i.insertBefore(X(),n),n,void 0,e??{})}return s._$AI(o),s};var ze=globalThis,E=class extends L{constructor(){super(...arguments),this.renderOptions={host:this},this._$Do=void 0}createRenderRoot(){let i=super.createRenderRoot();return this.renderOptions.renderBefore??=i.firstChild,i}update(i){let e=this.render();this.hasUpdated||(this.renderOptions.isConnected=this.isConnected),super.update(i),this._$Do=at(e,this.renderRoot,this.renderOptions)}connectedCallback(){super.connectedCallback(),this._$Do?.setConnected(!0)}disconnectedCallback(){super.disconnectedCallback(),this._$Do?.setConnected(!1)}render(){return j}};E._$litElement$=!0,E.finalized=!0,ze.litElementHydrateSupport?.({LitElement:E});var Pt=ze.litElementPolyfillSupport;Pt?.({LitElement:E});(ze.litElementVersions??=[]).push("4.2.2");var lt=new Map;function Mt(o){let i=lt.get(o);return i||(i=new Intl.DateTimeFormat("en-US",{timeZone:o,hourCycle:"h23",year:"numeric",month:"numeric",day:"numeric",hour:"numeric",minute:"numeric",second:"numeric"}),lt.set(o,i)),i}function _e(o,i){let e={};for(let t of Mt(i).formatToParts(new Date(o)))t.type!=="literal"&&(e[t.type]=parseInt(t.value,10));return{y:e.year,m:e.month,d:e.day,h:e.hour===24?0:e.hour,mi:e.minute,s:e.second}}function ie(o,i){let e=_e(o,i);return Date.UTC(e.y,e.m-1,e.d,e.h,e.mi,e.s)-Math.floor(o/1e3)*1e3}function De(o,i,e,t,s,n,r){let l=Date.UTC(o,i-1,e,t,s,n),a=l-ie(l,r);return a=l-ie(a,r),a}function R(o,i){let e=_e(o,i);return{y:e.y,m:e.m,d:e.d}}function y(o){return`${o.y}-${String(o.m).padStart(2,"0")}-${String(o.d).padStart(2,"0")}`}function ge(o,i){return De(o.y,o.m,o.d,0,0,0,i)}function K(o,i){let e=new Date(Date.UTC(o.y,o.m-1,o.d+i));return{y:e.getUTCFullYear(),m:e.getUTCMonth()+1,d:e.getUTCDate()}}function se(o,i){return ge(K(o,1),i)}function ve(o){return new Date(Math.floor(o/1e3)*1e3).toISOString().replace(/\.\d{3}Z$/,"Z")}function be(o){let i=Math.max(0,Math.round(o/1e3)),e=Math.floor(i/3600),t=Math.floor(i%3600/60),s=i%60;return e?`${e}:${String(t).padStart(2,"0")}:${String(s).padStart(2,"0")}`:`${t}:${String(s).padStart(2,"0")}`}var ye="media-source://unifiprotect",Y=864e5,ct=["#4f8ff7","#f5a623","#43b581","#b06ee8","#f45b69","#13c2c2","#e07b39","#7a8cff"],dt=["ring","person","vehicle","plate","animal","package","face","audio","motion"],At={person:"person",vehicle:"vehicle",animal:"animal",package:"package",face:"face","license plate":"plate"},ne=class extends Error{};function Ne(o){return o.startsWith(ye)?o.slice(ye.length).replace(/^\//,""):o}function He(o){return(o??"").toLowerCase().replace(/[^a-z0-9]/g,"")}var Rt=/(\d{1,2})[:.](\d{2})[:.](\d{2})(?:\s*([AaPp])\.?\s?[Mm]\.?)?\s+((?:\d+[hms]\s*)+)\s*(Ring Event|Motion Event|Object Detection|Audio Detection)(?:\s*-\s*(.*))?\s*$/;function It(o){let i=0;for(let e of o.matchAll(/(\d+)([hms])/g)){let t=parseInt(e[1],10);i+=e[2]==="h"?t*36e5:e[2]==="m"?t*6e4:t*1e3}return i}function Lt(o){if(!/^[0-9a-f]{24}$/i.test(o))return;let i=parseInt(o.slice(0,8),16)*1e3;if(!(i<142e10||i>Date.now()+Y))return i}function Ot(o,i){let e=new Set;if(o==="Ring Event")e.add("ring");else if(o==="Motion Event")e.add("motion");else if(o==="Audio Detection")e.add("audio");else if(o==="Object Detection"){for(let s of i.split(",")){let n=s.trim();if(!n)continue;let r=At[n.toLowerCase()];r?e.add(r):(e.add("vehicle"),n.includes(":")&&e.add("plate"))}e.size||e.add("motion")}e.size||e.add("motion");let t=dt.filter(s=>e.has(s));return{kinds:t,primary:t[0]}}function zt(o,i,e,t,s=Date.now()){let r=Ne(o.media_content_id).split(":");if(r.length!==3||r[1]!=="event")return;let[l,,a]=r,c=Rt.exec(o.title??""),p=Lt(a),h,_=0,v="Motion Event",u="";if(c){let C=parseInt(c[1],10),$=parseInt(c[2],10),k=parseInt(c[3],10),f=c[4]?.toLowerCase();f==="p"&&C<12&&(C+=12),f==="a"&&C===12&&(C=0),_=It(c[5]),v=c[6],u=(c[7]??"").trim();let w=e;p!==void 0&&(w=R(p,t)),h=De(w.y,w.m,w.d,C,$,k,t);let A=p??ge(e,t)+Y/2,S=[h-Y,h,h+Y];if(p!==void 0)h=S.reduce((z,P)=>Math.abs(P-A)<Math.abs(z-A)?P:z);else{let z=se(e,t);h>=z&&(h-=Y),h>s+6e4&&(h-=Y)}}else if(p!==void 0)h=p;else return;let{kinds:b,primary:g}=Ot(v,u);return{id:a,nvrId:l,camera:i,start:h,end:h+Math.max(_,1e3),kinds:b,primary:g,detail:u,thumb:o.thumbnail}}var Dt=new Set(["smoke_alarm_detected","co_alarm_detected","siren_detected","baby_cry_detected","speaking_detected","barking_detected","car_alarm_detected","car_horn_detected","glass_break_detected"]);function Ht(o,i){let e=o.entity_id,t=o.translation_key??"";if(e.startsWith("binary_sensor.")){let s=r=>r.test(e);if(t==="person_detected"||s(/_person_detected$/))return{entity:e,kind:"person",type:"binary"};if(t==="vehicle_detected"||s(/_vehicle_detected$/))return{entity:e,kind:"vehicle",type:"binary"};if(t==="animal_detected"||s(/_animal_detected$/))return{entity:e,kind:"animal",type:"binary"};if(t==="package_detected"||s(/_package_detected$/))return{entity:e,kind:"package",type:"binary"};if(Dt.has(t))return{entity:e,kind:"audio",type:"binary"};let n=i.states[e]?.attributes.device_class;return!t&&(n==="motion"||s(/_motion$/))?{entity:e,kind:"motion",type:"binary"}:void 0}if(e.startsWith("event.")){if(t==="doorbell"||/_doorbell$/.test(e))return{entity:e,kind:"ring",type:"event"};if(t==="package")return{entity:e,kind:"package",type:"event"};if(t==="vehicle")return{entity:e,kind:"vehicle",type:"event"}}}var ht=6e3;function Nt(o,i,e,t,s){let n=[];if(o.type==="event"){for(let l of i){let a=Date.parse(l.s);Number.isNaN(a)||a<e-1e3||a>t||n.push({entity:o.entity,kind:o.kind,start:a,end:a+ht})}return n}let r=null;for(let l of i){let a=(l.lc??l.lu??0)*1e3;l.s==="on"?r===null&&(r=Math.max(a,e-6*36e5)):r!==null&&(n.push({entity:o.entity,kind:o.kind,start:r,end:Math.max(a,r+1e3)}),r=null)}return r!==null&&n.push({entity:o.entity,kind:o.kind,start:r,end:s?null:t}),n}var re=class{constructor(){this.cameras=[];this.events=new Map;this.useHistory=!0;this.version=0;this.truncatedDays=new Set;this.limitHit=!1;this.settled=new Set;this.msLoaded=new Set;this.inflight=new Map;this.history=new Map;this.liveOpen=new Map;this.liveClosed=[];this.lastSeen=new Map;this.sensorCam=new Map;this.sensorRef=new Map;this.signCache=new Map;this.signInflight=new Map}get tz(){return this.hass.config.time_zone}bump(){this.version++}async browse(i){return this.hass.callWS({type:"media_source/browse_media",media_content_id:i})}async discover(i){let e;try{e=await this.browse(ye)}catch(c){throw new ne(`UniFi Protect media source not available (${c?.message??c}). Is the UniFi Protect integration set up with a local user (not API-key only)?`)}let t=c=>/^[^:]+:browse$/.test(Ne(c.media_content_id)),s=t(e)?[e]:(e.children??[]).filter(t),n=[];for(let c of s){let p=c.children?.length?c:await this.browse(c.media_content_id);for(let h of p.children??[]){let _=Ne(h.media_content_id).split(":");if(_.length!==3||_[1]!=="browse"||_[2]==="all")continue;let v=h.thumbnail?.match(/\/api\/camera_proxy\/([^?/]+)/);n.push({nvrId:_[0],camId:_[2],name:h.title,entityId:v?.[1]})}}let r=this.hass.entities??{},l=this.hass.devices??{},a=Object.values(r);return this.sensorCam.clear(),this.sensorRef.clear(),this.cameras=i.map((c,p)=>{let h=typeof c=="string"?{entity:c}:c,_=h.entity,v=this.hass.states[_],u=r[_]?.device_id??void 0,b=u?l[u]:void 0,g=n.find(k=>k.entityId&&u&&r[k.entityId]?.device_id===u);if(g||(g=n.find(k=>k.entityId===_)),!g){let k=[b?.name_by_user,b?.name,v?.attributes.friendly_name].map(He);g=n.find(f=>k.includes(He(f.name)))??n.find(f=>k.some(w=>w&&w.startsWith(He(f.name))))}let C=[];if(u)for(let k of a){if(k.device_id!==u||k.platform&&k.platform!=="unifiprotect")continue;let f=Ht(k,this.hass);f&&(C.push(f),this.sensorCam.set(f.entity,_),this.sensorRef.set(f.entity,f))}let $=h.name??b?.name_by_user??b?.name??g?.name??v?.attributes.friendly_name??_;return{entity:_,name:$,nvrId:g?.nvrId,protectId:g?.camId,color:ct[p%ct.length],sensors:C,opts:h}}),this.updateLive(!0),this.cameras}camera(i){return this.cameras.find(e=>e.entity===i)}todayKey(){return R(Date.now(),this.tz)}updateLive(i=!1){let e=!1,t=!1;for(let[s,n]of this.sensorRef){let r=this.hass.states[s];if(!r)continue;let l=`${r.state}|${r.last_changed}`;if(this.lastSeen.get(s)===l)continue;let a=!this.lastSeen.has(s);this.lastSeen.set(s,l);let c=Date.parse(r.last_changed);if(n.type==="binary"){let p=this.liveOpen.get(s);r.state==="on"?p?!p.eventId&&r.attributes.event_id&&(p.eventId=r.attributes.event_id,e=!0):(this.liveOpen.set(s,{entity:s,kind:n.kind,start:c,end:null,eventId:r.attributes.event_id}),e=!0):p&&(this.liveOpen.delete(s),this.liveClosed.push({...p,end:Math.max(c,p.start+1e3)}),e=!0,t=!0)}else if(!a&&!i){let p=Date.parse(r.state);Number.isNaN(p)||(this.liveClosed.push({entity:s,kind:n.kind,start:p,end:p+ht}),e=!0,t=!0)}}return e&&this.bump(),{changed:e,ended:t}}hasOngoing(){return this.liveOpen.size>0}async loadDay(i,e,t=!1){if(!i.protectId||!i.nvrId)return;let s=`${i.entity}|${y(e)}`;if(!t&&this.settled.has(s))return;let n=this.inflight.get(s);if(n)return n;let r=(async()=>{let l=`${i.nvrId}:browse:${i.protectId}:all:range:${e.y}:${e.m}:${e.d}`,a=await this.browse(`${ye}/${l}`),c=Date.now();for(let p of a.children??[]){let h=zt(p,i.entity,e,this.tz,c);h&&this.events.set(h.id,h)}/TRUNCATED/.test(a.title??"")&&this.truncatedDays.add(s),this.msLoaded.add(s),se(e,this.tz)<c-5*6e4&&this.settled.add(s),this.bump()})().finally(()=>this.inflight.delete(s));return this.inflight.set(s,r),r}async loadHistory(i,e=!1){if(!this.useHistory)return;let t=[...this.sensorRef.values()];if(!t.length)return;let s=`hist|${y(i)}`;if(!e&&this.settled.has(s))return;let n=this.inflight.get(s);if(n)return n;let r=(async()=>{let l=Date.now(),a=ge(i,this.tz),c=Math.min(se(i,this.tz),l);if(c<=a)return;let p=await this.hass.callWS({type:"history/history_during_period",start_time:new Date(a).toISOString(),end_time:new Date(c).toISOString(),entity_ids:t.map(v=>v.entity),include_start_time_state:!0,significant_changes_only:!1,minimal_response:!0,no_attributes:!0}),h=y(i)===y(this.todayKey()),_=[];for(let v of t){let u=p?.[v.entity];if(!u?.length)continue;let b=h&&this.hass.states[v.entity]?.state==="on";_.push(...Nt(v,u,a,c,b))}this.history.set(y(i),_),se(i,this.tz)<l-5*6e4&&this.settled.add(s),this.bump()})().catch(()=>{}).finally(()=>this.inflight.delete(s));return this.inflight.set(s,r),r}async loadDayAll(i,e=!1){await Promise.all([...this.cameras.map(t=>this.loadDay(t,i,e).catch(()=>{})),this.loadHistory(i,e)]),(!this.oldestDay||y(i)<y(this.oldestDay))&&(this.oldestDay=i)}async ensureRange(i,e,t=this.cameras){let s=this.tz,n=R(i,s),r=R(Math.min(e,Date.now()),s),l=[],a=0;for(;y(n)<=y(r)&&a++<14;){for(let p of t){let h=`${p.entity}|${y(n)}`;!this.settled.has(h)&&!this.inflight.has(h)&&l.push(this.loadDay(p,n).catch(()=>{}))}let c=`hist|${y(n)}`;!this.settled.has(c)&&!this.inflight.has(c)&&!this.history.has(y(n))&&l.push(this.loadHistory(n)),n=K(n,1)}return l.length?(await Promise.all(l),!0):!1}async loadOlder(){let i=this.oldestDay?K(this.oldestDay,-1):this.todayKey();return await this.loadDayAll(i),i}async refreshToday(){let i=this.todayKey();await Promise.all([...this.cameras.map(t=>this.loadDay(t,i,!0).catch(()=>{})),this.loadHistory(i,!0)]);let e=Date.now()-2*6e4;this.liveClosed=this.liveClosed.filter(t=>(t.end??0)>e)}allEvents(){let i=Math.floor(Date.now()/5e3),e=this.mergedCache;if(e&&e.version===this.version&&(e.minute===i||!this.liveOpen.size))return e.list;let t=Date.now(),s=[...this.events.values()],n=new Map;for(let u of s){let b=n.get(u.camera)??[];b.push(u),n.set(u.camera,b)}for(let u of n.values())u.sort((b,g)=>b.start-g.start);let r=new Map,l=u=>{let b=`${u.entity}|${Math.round(u.start/2e3)}`,g=r.get(b);if(!g){r.set(b,{...u});return}let C=[g.end,u.end].filter($=>$!==null);(g.end===null||u.end===null)&&this.liveOpen.has(u.entity)?g.end=null:g.end=C.length?Math.max(...C):null,g.eventId??=u.eventId};for(let u of this.history.values())u.forEach(l);this.liveClosed.forEach(l),this.liveOpen.forEach(l);for(let u of r.values())u.end===null&&!this.liveOpen.has(u.entity)&&(u.end=Math.min(t,u.start+10*6e4));let a=new Map;for(let u of r.values()){let b=this.sensorCam.get(u.entity);if(!b)continue;let g=a.get(b)??[];g.push(u),a.set(b,g)}let c=new Map;for(let u of s){let b=y(R(u.start,this.tz));(c.get(b)??0)<u.start&&c.set(b,u.start)}let p=[],h=new Map;for(let[u,b]of a){let g=this.camera(u);if(!g)continue;b.sort((f,w)=>f.start-w.start);let C=[],$;for(let f of b){let w=f.end??t;$&&f.start<=$.end+1500?($.end=Math.max($.end,w),$.ongoing||=f.end===null,$.kinds.add(f.kind),f.kind!=="motion"&&f.eventId?$.eventId=f.eventId:$.eventId??=f.eventId):($={start:f.start,end:w,ongoing:f.end===null,kinds:new Set([f.kind]),eventId:f.eventId},C.push($))}let k=n.get(u)??[];for(let f of C){let w=y(R(f.start,this.tz));if(!f.ongoing){let P=this.msLoaded.has(`${u}|${w}`),T=c.get(w);if(P&&T!==void 0&&f.start<=T+3e4||this.covered(k,f.start,f.end))continue;P&&T!==void 0&&f.start<t-3*6e4&&h.set(w,(h.get(w)??0)+1)}let A=dt.filter(P=>f.kinds.has(P)),S=A.length>1?A.filter(P=>P!=="motion"):A,z=f.eventId&&g.nvrId?`/api/unifiprotect/thumbnail/${g.nvrId}/${f.eventId}?width=640&height=360`:this.snapshotPath(g,f.ongoing?t-4e3:f.start+Math.min(2500,(f.end-f.start)/2),360)??null;p.push({id:`h:${u}:${Math.round(f.start/1e3)}`,nvrId:g.nvrId??"",camera:u,start:f.start,end:f.ongoing?t:f.end,kinds:S,primary:S[0],detail:"",thumb:z,ongoing:f.ongoing,synthetic:!0})}}let _=[...h.values()].some(u=>u>=5);this.limitHit=_;let v=[...s,...p];return this.mergedCache={version:this.version,minute:i,list:v},v}covered(i,e,t){let s=0,n=i.length;for(;s<n;){let r=s+n>>1;i[r].start<e-10*6e4?s=r+1:n=r}for(let r=s;r<i.length;r++){let l=i[r];if(l.start>t+1e4)break;if(Math.abs(l.start-e)<12e3)return!0;let a=Math.min(l.end,t)-Math.max(l.start,e);if(a>0&&a>=.4*Math.min(l.end-l.start,t-e))return!0}return!1}sortedEvents(i){let e=this.allEvents();return(i?e.filter(i):[...e]).sort((t,s)=>s.start-t.start)}async sign(i,e=86400){let t=this.signCache.get(i);if(t&&t.exp>Date.now()+6e4)return t.url;let s=this.signInflight.get(i);if(s)return s;let n=this.hass.callWS({type:"auth/sign_path",path:i,expires:e}).then(r=>{let l=this.hass.hassUrl?this.hass.hassUrl(r.path):r.path;return this.signCache.set(i,{url:l,exp:Date.now()+e*1e3}),l}).finally(()=>this.signInflight.delete(i));return this.signInflight.set(i,n),n}videoPath(i,e,t){if(!(!i.nvrId||!i.protectId))return`/api/unifiprotect/video/${i.nvrId}/${i.protectId}/${ve(e)}/${ve(t)}`}snapshotPath(i,e,t=320){if(!(!i.nvrId||!i.protectId))return`/api/unifiprotect/snapshot/${i.nvrId}/${i.protectId}/${ve(e)}?width=${t}`}dayLabelParts(i){return _e(i,this.tz)}};var Ut={live:"Live",events:"Events",recordings:"Recordings",timeline:"Timeline",download:"Download",fullscreen:"Fullscreen",all_cameras:"All cameras",today:"Today",yesterday:"Yesterday",no_events:"No events found",loading:"Loading\u2026",load_more:"Load older events",end_reached:"No older events loaded (limit reached)",no_recording:"No recording available at this time",not_mapped:"Could not link this camera to UniFi Protect",now:"Now",zoom_in:"Zoom in",zoom_out:"Zoom out",previous:"Previous",next:"Next",camera:"Camera",filter:"Filter",truncated:'Some days hit the event limit of the integration (option "max_media").',no_cameras:'Add at least one UniFi Protect camera entity under "cameras".',recording:"Recording",overview:"Overview",ongoing:"Ongoing",toggle_timeline:"Timeline",limit_hint:'The UniFi Protect integration loads max. 1000 events per day; later ones are shown from sensor history (snapshot thumbnails). Raise "max_media" in the integration options for full thumbnails.'},Ft={live:"Live",events:"Gebeurtenissen",recordings:"Opnames",timeline:"Tijdlijn",download:"Downloaden",fullscreen:"Volledig scherm",all_cameras:"Alle camera's",today:"Vandaag",yesterday:"Gisteren",no_events:"Geen gebeurtenissen gevonden",loading:"Laden\u2026",load_more:"Oudere gebeurtenissen laden",end_reached:"Geen oudere gebeurtenissen geladen (limiet bereikt)",no_recording:"Geen opname beschikbaar op dit tijdstip",not_mapped:"Deze camera kon niet aan UniFi Protect gekoppeld worden",now:"Nu",zoom_in:"Inzoomen",zoom_out:"Uitzoomen",previous:"Vorige",next:"Volgende",camera:"Camera",filter:"Filter",truncated:'Sommige dagen bereikten de limiet van de integratie (optie "max_media").',no_cameras:'Voeg minstens \xE9\xE9n UniFi Protect camera-entiteit toe onder "cameras".',recording:"Opname",overview:"Overzicht",ongoing:"Bezig",toggle_timeline:"Tijdlijn",limit_hint:'De UniFi Protect-integratie laadt max. 1000 gebeurtenissen per dag; latere worden via sensorhistorie getoond (snapshot als miniatuur). Verhoog "Maximum aantal te laden gebeurtenissen" in de integratie-opties voor volledige miniaturen.'},jt={ring:"Doorbell",person:"Person",vehicle:"Vehicle",plate:"License plate",animal:"Animal",package:"Package",face:"Face",audio:"Audio",motion:"Motion"},Kt={ring:"Deurbel",person:"Persoon",vehicle:"Voertuig",plate:"Kenteken",animal:"Dier",package:"Pakket",face:"Gezicht",audio:"Geluid",motion:"Beweging"};function oe(o){let i=(o??"").toLowerCase().startsWith("nl");return{...i?Ft:Ut,kind:i?Kt:jt,lang:o||"en"}}var O={ring:"mdi:doorbell",person:"mdi:account",vehicle:"mdi:car",plate:"mdi:card-text-outline",animal:"mdi:paw",package:"mdi:package-variant-closed",face:"mdi:face-recognition",audio:"mdi:volume-high",motion:"mdi:motion-sensor"},I={ring:"#f45b69",person:"#4f8ff7",vehicle:"#f5a623",plate:"#e8b923",animal:"#43b581",package:"#b06ee8",face:"#ff7ab6",audio:"#13c2c2",motion:"#8a8f98"},pt=["person","vehicle","plate","animal","package","face","ring","audio","motion"];var Ue;function Vt(o,i){return customElements.get("ha-camera-stream")?Promise.resolve(!0):(Ue||(Ue=(async()=>{let e=window.loadCardHelpers;if(!e)return!1;try{let s=await(await e()).createCardElement({type:"picture-entity",entity:i,camera_view:"live"});s.hass=o,await Promise.race([customElements.whenDefined("ha-camera-stream"),new Promise(n=>setTimeout(n,6e3))])}catch{}return!!customElements.get("ha-camera-stream")})()),Ue)}function ut(o,i=0){if(i>6)return null;let e=o.querySelector("video, img");if(e)return e;for(let t of Array.from(o.querySelectorAll("*")))if(t.shadowRoot){let s=ut(t.shadowRoot,i+1);if(s)return s}return null}var V=class extends E{constructor(){super(...arguments);this.fit="contain";this.mode="stream";this.interval=3;this._fallback=!1;this._loading=!1}connectedCallback(){super.connectedCallback(),this._snapshotMode&&this._startSnapshots()}disconnectedCallback(){super.disconnectedCallback(),clearInterval(this._timer),clearTimeout(this._watchdog),this._timer=void 0}get _snapshotMode(){return this.mode==="snapshot"||this._fallback||this._ready===!1}_startSnapshots(){if(this._timer)return;let e=()=>{if(document.hidden||this._loading||!this.isConnected)return;let t=this.entity?this.hass?.states[this.entity]?.attributes.entity_picture:void 0;if(!t)return;let s=`${t}${t.includes("?")?"&":"?"}_t=${Date.now()}`;this._loading=!0;let n=new Image;n.onload=()=>{this._loading=!1,this._src=s},n.onerror=()=>{this._loading=!1},n.src=s};e(),this._timer=window.setInterval(e,Math.max(1,this.interval)*1e3)}willUpdate(){if(this.mode==="snapshot"){this._startSnapshots();return}this._ready===void 0&&this.hass&&this.entity&&(this._ready=!1,Vt(this.hass,this.entity).then(e=>{if(this._ready=e,!e){this._startSnapshots();return}this._watchdog=window.setTimeout(()=>{let t=ut(this.renderRoot);(t instanceof HTMLVideoElement?t.readyState>=2:t instanceof HTMLImageElement&&t.complete&&t.naturalWidth>0)||(this._fallback=!0,this._startSnapshots())},12e3)}))}shouldUpdate(e){if(e.size===1&&e.has("hass")){let t=e.get("hass");return!t||!this.entity||t.states[this.entity]!==this.hass?.states[this.entity]}return!0}render(){let e=this.entity?this.hass?.states[this.entity]:void 0;return e?!this._snapshotMode&&this._ready?d`<ha-camera-stream
          class=${this.fit}
          .hass=${this.hass}
          .stateObj=${e}
          .muted=${!0}
          .controls=${!1}
          .allowExoPlayer=${!0}
          fit-mode=${this.fit}
        ></ha-camera-stream>
        <span class="badge">HA</span>`:this.mode==="stream"&&this._ready===!1&&!this._src?d`<div class="spin"></div>`:d`${this._src?d`<img class=${this.fit} src=${this._src} alt="" />`:d`<div class="spin"></div>`}
      ${this.mode==="stream"?d`<span class="badge warn">SNAPSHOT</span>`:m}`:m}};V.properties={hass:{attribute:!1},entity:{attribute:!1},fit:{attribute:!1},mode:{attribute:!1},interval:{attribute:!1},_ready:{state:!0},_fallback:{state:!0},_src:{state:!0}},V.styles=M`
    :host {
      display: block;
      width: 100%;
      height: 100%;
      position: relative;
      overflow: hidden;
      background: #000;
      --video-max-height: 100%;
    }
    ha-camera-stream {
      position: absolute;
      inset: 0;
      width: 100%;
      height: 100%;
      display: flex;
      align-items: center;
      justify-content: center;
    }
    img {
      width: 100%;
      height: 100%;
      display: block;
      object-fit: contain;
    }
    .cover {
      object-fit: cover;
    }
    .badge {
      position: absolute;
      right: 6px;
      bottom: 6px;
      font-size: 9px;
      font-weight: 700;
      letter-spacing: 0.06em;
      padding: 1px 5px;
      border-radius: 4px;
      background: rgba(0, 0, 0, 0.5);
      color: rgba(255, 255, 255, 0.75);
      pointer-events: none;
    }
    .badge.warn {
      background: rgba(255, 152, 0, 0.85);
      color: #000;
    }
    .spin {
      position: absolute;
      left: 50%;
      top: 50%;
      width: 28px;
      height: 28px;
      margin: -14px 0 0 -14px;
      border-radius: 50%;
      border: 3px solid rgba(255, 255, 255, 0.2);
      border-top-color: var(--primary-color, #03a9f4);
      animation: s 0.9s linear infinite;
    }
    @keyframes s {
      to {
        transform: rotate(360deg);
      }
    }
  `;customElements.get("upc-ha-live")||customElements.define("upc-ha-live",V);var qt=["avc1.640029","avc1.64002A","avc1.640033","hvc1.1.6.L153.B0","mp4a.40.2","mp4a.40.5","flac","opus"],ae=class extends E{constructor(){super(...arguments);this.modes=["webrtc","mse"];this.fit="contain";this._status="connecting";this._gen=0;this._visible=!0;this._onVis=()=>{document.hidden?this._stop():this._visible&&this._start()}}connectedCallback(){super.connectedCallback(),this._io=new IntersectionObserver(e=>{let t=e[0]?.isIntersecting??!0;t!==this._visible&&(this._visible=t,t?this._start():this._stop())}),this._io.observe(this),document.addEventListener("visibilitychange",this._onVis),this.updateComplete.then(()=>this._start())}disconnectedCallback(){super.disconnectedCallback(),this._io?.disconnect(),document.removeEventListener("visibilitychange",this._onVis),this._stop()}updated(e){e.has("resolve")&&e.get("resolve")!==void 0&&this._start()}get _video(){return this.renderRoot.querySelector("video")}_stop(){this._gen++,clearTimeout(this._retry),clearTimeout(this._watchdog);try{this._ws?.close()}catch{}this._ws=void 0,this._pc?.close(),this._pc=void 0;let e=this._video;e&&(e.pause(),e.srcObject=null,e.removeAttribute("src"),e.load()),this._ms=void 0}async _start(e=0){if(this._stop(),!this.isConnected||document.hidden||!this._visible)return;let t=this._gen,s=this.modes[e];if(!s){this._status="error",this._retry=window.setTimeout(()=>this._start(0),1e4);return}this._status="connecting",this._mode=s;let n;try{n=await this.resolve?.()}catch{n=void 0}if(t!==this._gen)return;if(!n){this._status="error";return}await this.updateComplete;let r=new WebSocket(n);r.binaryType="arraybuffer",this._ws=r;let l=()=>{t===this._gen&&this._start(e+1)};this._watchdog=window.setTimeout(()=>{t===this._gen&&this._status!=="playing"&&l()},s==="webrtc"?7e3:9e3),r.onclose=()=>{t===this._gen&&(this._status==="playing"?this._retry=window.setTimeout(()=>this._start(e),2e3):l())},r.onerror=()=>{},r.onopen=()=>{s==="webrtc"?this._webrtc(r,t,l):this._mse(r,t,l)}}_playing(e){e===this._gen&&(this._status="playing",clearTimeout(this._watchdog))}async _webrtc(e,t,s){if(!("RTCPeerConnection"in window))return s();let n=new RTCPeerConnection({bundlePolicy:"max-bundle",iceServers:[{urls:["stun:stun.cloudflare.com:3478","stun:stun.l.google.com:19302"]}]});this._pc=n;let r=new MediaStream;n.addTransceiver("video",{direction:"recvonly"}),n.addTransceiver("audio",{direction:"recvonly"}),n.ontrack=a=>{r.addTrack(a.track);let c=this._video;c&&c.srcObject!==r&&(c.srcObject=r,c.play().catch(()=>{}))},n.onconnectionstatechange=()=>{t===this._gen&&(n.connectionState==="failed"&&s(),n.connectionState==="disconnected"&&(this._retry=window.setTimeout(()=>this._start(0),2e3)))},n.onicecandidate=a=>{a.candidate&&e.readyState===WebSocket.OPEN&&e.send(JSON.stringify({type:"webrtc/candidate",value:a.candidate.candidate}))},e.onmessage=async a=>{if(typeof a.data!="string")return;let c=JSON.parse(a.data);try{c.type==="webrtc/answer"?await n.setRemoteDescription({type:"answer",sdp:c.value}):c.type==="webrtc/candidate"&&c.value?await n.addIceCandidate({candidate:c.value,sdpMid:"0"}):c.type==="error"&&s()}catch{}};let l=await n.createOffer();await n.setLocalDescription(l),t===this._gen&&e.send(JSON.stringify({type:"webrtc/offer",value:n.localDescription?.sdp??l.sdp}))}_mse(e,t,s){let n=window.ManagedMediaSource??window.MediaSource,r=this._video;if(!n||!r)return s();let l=new n;this._ms=l,window.ManagedMediaSource&&n===window.ManagedMediaSource?(r.disableRemotePlayback=!0,r.srcObject=l):r.src=URL.createObjectURL(l),l.addEventListener("sourceopen",()=>{if(t!==this._gen)return;let h=qt.filter(_=>n.isTypeSupported(`video/mp4; codecs="${_}"`)).join(",");e.send(JSON.stringify({type:"mse",value:h}))},{once:!0});let a,c=[],p=()=>{if(!(!a||a.updating||!c.length))try{a.appendBuffer(c.shift())}catch{c.length=0}};e.onmessage=h=>{if(typeof h.data=="string"){let _=JSON.parse(h.data);if(_.type==="mse")try{a=l.addSourceBuffer(_.value),a.mode="segments",a.addEventListener("updateend",()=>{if(a&&!a.updating&&a.buffered.length){let v=a.buffered.end(a.buffered.length-1),u=a.buffered.start(0);if(v-r.currentTime>2&&(r.currentTime=v-.4),v-u>20&&!a.updating)try{a.remove(u,v-10);return}catch{}}p()}),r.play().catch(()=>{})}catch{s()}else _.type==="error"&&s();return}c.push(h.data),p()}}render(){return d`<video
        class=${this.fit}
        autoplay
        muted
        playsinline
        @playing=${()=>this._playing(this._gen)}
      ></video>
      ${this._status!=="playing"?d`<div class="status">
            ${this._status==="error"?d`<ha-icon icon="mdi:video-off-outline"></ha-icon>`:d`<div class="spin"></div>`}
            <span>${this._status==="error"?"go2rtc":this._mode?.toUpperCase()}</span>
          </div>`:d`<span class="badge">${this._mode?.toUpperCase()}</span>`}`}};ae.properties={resolve:{attribute:!1},modes:{attribute:!1},fit:{attribute:!1},_status:{state:!0},_mode:{state:!0}},ae.styles=M`
    :host {
      display: block;
      position: relative;
      width: 100%;
      height: 100%;
      background: #000;
      overflow: hidden;
    }
    video {
      width: 100%;
      height: 100%;
      display: block;
      object-fit: contain;
    }
    video.cover {
      object-fit: cover;
    }
    .status {
      position: absolute;
      inset: 0;
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      gap: 8px;
      color: rgba(255, 255, 255, 0.7);
      font-size: 11px;
      letter-spacing: 0.05em;
    }
    .spin {
      width: 28px;
      height: 28px;
      border-radius: 50%;
      border: 3px solid rgba(255, 255, 255, 0.2);
      border-top-color: var(--primary-color, #03a9f4);
      animation: s 0.9s linear infinite;
    }
    @keyframes s {
      to {
        transform: rotate(360deg);
      }
    }
    .badge {
      position: absolute;
      right: 6px;
      bottom: 6px;
      font-size: 9px;
      font-weight: 700;
      letter-spacing: 0.06em;
      padding: 1px 5px;
      border-radius: 4px;
      background: rgba(0, 0, 0, 0.5);
      color: rgba(255, 255, 255, 0.75);
      pointer-events: none;
    }
  `;customElements.get("upc-go2rtc")||customElements.define("upc-go2rtc",ae);var mt=M`
    :host {
    display: block;
    min-width: 0;
    max-width: 100%;
    /* never let content (e.g. the thumbnail strip) widen the card in grid/sections layouts */
    contain: inline-size;
  }
  ha-card {
    overflow: hidden;
    display: flex;
    flex-direction: column;
    position: relative;
    min-width: 0;
    max-width: 100%;
  }
  .body,
  .main,
  .carousel,
  .menu {
    min-width: 0;
  }
  .carousel {
    contain: inline-size;
  }
  .ggrid .tile {
    content-visibility: auto;
    contain-intrinsic-size: auto 160px;
  }
  ha-card.fs {
    height: 100vh;
    border-radius: 0;
  }
  ha-card.fs .body {
    flex: 1;
    height: auto !important;
    min-height: 0;
  }
  button {
    font: inherit;
  }

  /* ---------- layout ---------- */
  .body.wide {
    display: flex;
    min-height: 0;
  }
  .body.wide .main {
    flex: 1;
    min-width: 0;
    display: flex;
    flex-direction: column;
  }
  .body.wide .side {
    width: var(--side-w, 360px);
    flex-shrink: 0;
    border-left: 1px solid var(--divider-color, rgba(127, 127, 127, 0.2));
    display: flex;
    flex-direction: column;
    min-height: 0;
  }
  .body.narrow {
    display: flex;
    flex-direction: column;
  }
  .body.narrow .main {
    height: var(--main-h);
    display: flex;
    flex-direction: column;
  }
  .body.narrow .side {
    height: var(--side-h);
    border-top: 1px solid var(--divider-color, rgba(127, 127, 127, 0.2));
    display: flex;
    flex-direction: column;
  }
  .body.narrow > .gallery {
    height: calc(var(--main-h) + var(--side-h));
  }
  .side upc-timeline {
    flex: 1;
    min-height: 0;
  }

  /* ---------- media ---------- */
  .media {
    position: relative;
    flex: 1;
    min-height: 0;
    background: #000;
    overflow: hidden;
    color: #fff;
  }
  .live,
  video {
    position: absolute;
    inset: 0;
    width: 100%;
    height: 100%;
  }
  video {
    object-fit: contain;
    background: #000;
  }
  .grid-live {
    position: absolute;
    inset: 0;
    display: grid;
    gap: 2px;
    background: #000;
  }
  .gtile {
    position: relative;
    overflow: hidden;
    cursor: pointer;
    background: #000;
    min-height: 0;
  }
  .gtile > :first-child {
    position: absolute;
    inset: 0;
  }
  .gtile.ongoing::after {
    content: '';
    position: absolute;
    inset: 0;
    box-shadow: inset 0 0 0 3px var(--error-color, #f44336);
    pointer-events: none;
  }
  .gtile:hover .glabel {
    background: rgba(0, 0, 0, 0.75);
  }
  .glabel {
    position: absolute;
    left: 6px;
    bottom: 6px;
    display: flex;
    align-items: center;
    gap: 5px;
    font-size: 12px;
    padding: 3px 8px;
    border-radius: 12px;
    background: rgba(0, 0, 0, 0.55);
    pointer-events: none;
  }
  .glabel i {
    width: 8px;
    height: 8px;
    border-radius: 50%;
  }
  .back-live {
    position: absolute;
    top: 8px;
    right: 8px;
    z-index: 4;
    border: none;
    background: none;
    padding: 0;
    cursor: pointer;
  }
  .msg {
    position: absolute;
    inset: 0;
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    gap: 8px;
    color: rgba(255, 255, 255, 0.75);
    font-size: 14px;
  }
  .msg ha-icon {
    --mdc-icon-size: 40px;
  }
  .nav {
    position: absolute;
    top: 50%;
    transform: translateY(-50%);
    z-index: 3;
    border: none;
    background: rgba(0, 0, 0, 0.35);
    color: #fff;
    width: 40px;
    height: 64px;
    cursor: pointer;
    display: flex;
    align-items: center;
    justify-content: center;
    opacity: 0;
    transition: opacity 0.2s;
  }
  .media:hover .nav,
  .nav:focus-visible {
    opacity: 1;
  }
  @media (hover: none) {
    .nav {
      opacity: 0.8;
    }
  }
  .nav.prev {
    left: 0;
    border-radius: 0 8px 8px 0;
  }
  .nav.next {
    right: 0;
    border-radius: 8px 0 0 8px;
  }
  .nav ha-icon {
    --mdc-icon-size: 32px;
  }
  .info {
    position: absolute;
    left: 8px;
    bottom: 54px;
    z-index: 2;
    display: flex;
    align-items: center;
    flex-wrap: wrap;
    gap: 6px;
    max-width: calc(100% - 16px);
    font-size: 13px;
    padding: 4px 10px;
    border-radius: 14px;
    background: rgba(0, 0, 0, 0.55);
    pointer-events: none;
    transition: opacity 0.3s;
  }
  .info.m-recording {
    bottom: 60px;
  }
  .info.m-live {
    bottom: 10px;
  }
  .kchip.ongoing {
    box-shadow: 0 0 0 1px #fff;
    animation: pulse 1.6s infinite;
  }
  .rec-controls {
    position: absolute;
    left: 0;
    right: 0;
    bottom: 0;
    z-index: 3;
    display: flex;
    align-items: center;
    gap: 4px;
    padding: 18px 8px 6px;
    background: linear-gradient(to top, rgba(0, 0, 0, 0.75), rgba(0, 0, 0, 0));
    color: #fff;
  }
  .rec-controls button {
    border: none;
    background: none;
    color: inherit;
    cursor: pointer;
    width: 34px;
    height: 34px;
    border-radius: 50%;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    flex-shrink: 0;
  }
  .rec-controls button:hover {
    background: rgba(255, 255, 255, 0.15);
  }
  .rec-controls button.rate {
    width: auto;
    padding: 0 8px;
    border-radius: 12px;
    font-size: 13px;
    font-weight: 600;
  }
  .rec-controls input[type='range'] {
    flex: 1;
    min-width: 40px;
    accent-color: var(--primary-color, #03a9f4);
    cursor: pointer;
  }
  .rc-time {
    font-size: 12px;
    opacity: 0.85;
    font-variant-numeric: tabular-nums;
  }
  @media (max-width: 480px) {
    .rc-time {
      display: none;
    }
  }
  .dl {
    position: absolute;
    left: 50%;
    top: calc(50% + 34px);
    width: 120px;
    margin-left: -60px;
    height: 4px;
    border-radius: 2px;
    background: rgba(255, 255, 255, 0.2);
    overflow: hidden;
  }
  .dl div {
    height: 100%;
    background: var(--primary-color, #03a9f4);
    transition: width 0.1s;
  }
  .media:not(:hover) .info {
    opacity: 0.85;
  }
  .dot {
    width: 8px;
    height: 8px;
    border-radius: 50%;
    display: inline-block;
  }
  .kchip {
    display: inline-flex;
    align-items: center;
    gap: 3px;
    padding: 1px 7px 1px 4px;
    border-radius: 10px;
    background: var(--c, #555);
    font-size: 12px;
    font-weight: 500;
  }
  .kchip.rec {
    background: #d32f2f;
  }
  .kchip ha-icon {
    --mdc-icon-size: 14px;
  }
  .detail {
    opacity: 0.85;
    font-size: 12px;
  }

  /* ---------- menu ---------- */
  .menu {
    display: flex;
    align-items: center;
    gap: 2px;
    padding: 4px 6px;
    border-bottom: 1px solid var(--divider-color, rgba(127, 127, 127, 0.2));
    color: var(--primary-text-color);
    position: relative;
    z-index: 6;
  }
  .spacer {
    flex: 1;
  }
  .mbtn {
    border: none;
    background: none;
    color: inherit;
    cursor: pointer;
    width: 36px;
    height: 36px;
    border-radius: 50%;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    opacity: 0.8;
    text-decoration: none;
  }
  .mbtn:hover {
    opacity: 1;
    background: rgba(127, 127, 127, 0.18);
  }
  .mbtn.active {
    opacity: 1;
    color: var(--primary-color, #03a9f4);
    background: rgba(3, 169, 244, 0.12);
  }
  .live-badge {
    display: inline-flex;
    align-items: center;
    gap: 5px;
    font-size: 11px;
    font-weight: 700;
    letter-spacing: 0.06em;
    padding: 2px 8px;
    border-radius: 10px;
    background: rgba(211, 47, 47, 0.92);
    color: #fff;
  }
  .live-badge i {
    width: 7px;
    height: 7px;
    border-radius: 50%;
    background: #fff;
    animation: pulse 1.6s infinite;
  }
  @keyframes pulse {
    50% {
      opacity: 0.3;
    }
  }
  .cam-select {
    position: relative;
    min-width: 0;
  }
  .cam-btn {
    border: none;
    background: none;
    color: inherit;
    display: flex;
    align-items: center;
    gap: 8px;
    cursor: pointer;
    padding: 6px 10px;
    border-radius: 18px;
    font-size: 15px;
    font-weight: 500;
    max-width: 100%;
  }
  .cam-btn .dot {
    width: 10px;
    height: 10px;
    border-radius: 50%;
    flex-shrink: 0;
  }
  .cam-btn span {
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
  }
  .cam-btn:hover:not(:disabled) {
    background: rgba(127, 127, 127, 0.18);
  }
  .cam-btn:disabled {
    cursor: default;
  }
  .cam-btn ha-icon {
    --mdc-icon-size: 20px;
    flex-shrink: 0;
  }
  .cam-menu {
    position: absolute;
    top: calc(100% + 4px);
    left: 0;
    min-width: 220px;
    background: var(--card-background-color, #fff);
    color: var(--primary-text-color);
    border-radius: 10px;
    box-shadow: 0 4px 18px rgba(0, 0, 0, 0.4);
    padding: 6px;
    z-index: 10;
    display: flex;
    flex-direction: column;
  }
  .cam-menu button {
    border: none;
    background: none;
    color: inherit;
    text-align: left;
    padding: 8px 10px;
    border-radius: 6px;
    cursor: pointer;
    display: flex;
    align-items: center;
    gap: 8px;
  }
  .cam-menu button:hover {
    background: rgba(127, 127, 127, 0.15);
  }
  .cam-menu button.active {
    font-weight: 600;
    color: var(--primary-color);
  }
  .ongo {
    color: var(--error-color, #f44336);
    margin-left: auto;
    animation: pulse 1.4s infinite;
  }
  .cam-menu i,
  .chip i,
  .tile .cam i {
    width: 8px;
    height: 8px;
    border-radius: 50%;
    display: inline-block;
    flex-shrink: 0;
  }

  /* ---------- tiles ---------- */
  .tile {
    position: relative;
    border-radius: 8px;
    overflow: hidden;
    cursor: pointer;
    aspect-ratio: 16 / 9;
    background: #111;
    color: #fff;
    flex-shrink: 0;
    outline: 2px solid transparent;
    outline-offset: -2px;
    transition: outline-color 0.15s, transform 0.15s;
  }
  .tile upc-thumb {
    position: absolute;
    inset: 0;
  }
  .tile:hover {
    transform: translateY(-1px);
  }
  .tile.ongoing {
    outline-color: var(--error-color, #f44336);
  }
  .ongo-badge {
    margin-right: auto;
    display: inline-flex;
    align-items: center;
    gap: 4px;
    font-size: 10px;
    font-weight: 700;
    text-transform: uppercase;
    padding: 1px 6px;
    border-radius: 8px;
    background: rgba(211, 47, 47, 0.9);
  }
  .ongo-badge i {
    width: 6px;
    height: 6px;
    border-radius: 50%;
    background: #fff;
    animation: pulse 1.4s infinite;
  }
  .tile.sel {
    outline-color: var(--primary-color, #03a9f4);
    outline-width: 3px;
    outline-offset: -3px;
  }
  .tile-top,
  .tile-bottom {
    position: absolute;
    left: 0;
    right: 0;
    display: flex;
    align-items: center;
    gap: 4px;
    padding: 4px 6px;
    font-size: 11px;
    pointer-events: none;
  }
  .tile-top {
    top: 0;
    justify-content: flex-end;
  }
  .tile-bottom {
    bottom: 0;
    background: linear-gradient(to top, rgba(0, 0, 0, 0.75), rgba(0, 0, 0, 0));
    padding-top: 14px;
  }
  .tile-bottom .time {
    font-weight: 600;
  }
  .tile-bottom .cam {
    display: inline-flex;
    align-items: center;
    gap: 4px;
    overflow: hidden;
    white-space: nowrap;
    text-overflow: ellipsis;
    opacity: 0.9;
    min-width: 0;
  }
  .tile-bottom .dur {
    margin-left: auto;
    opacity: 0.85;
    font-variant-numeric: tabular-nums;
  }
  .kinds {
    display: flex;
    gap: 3px;
  }
  .kicon {
    width: 20px;
    height: 20px;
    border-radius: 50%;
    background: var(--c);
    display: inline-flex;
    align-items: center;
    justify-content: center;
    box-shadow: 0 1px 3px rgba(0, 0, 0, 0.5);
  }
  .kicon ha-icon {
    --mdc-icon-size: 13px;
  }
  .tile.compact .kicon {
    width: 17px;
    height: 17px;
  }
  .tile.compact .kicon ha-icon {
    --mdc-icon-size: 11px;
  }

  /* ---------- carousel ---------- */
  .carousel {
    display: flex;
    gap: 6px;
    padding: 6px;
    overflow-x: auto;
    overflow-y: hidden;
    scrollbar-width: thin;
    height: calc(var(--thumb-w, 200px) * 0.5625 + 14px);
    box-sizing: border-box;
    flex-shrink: 0;
    align-items: stretch;
  }
  .carousel .tile {
    width: var(--thumb-w, 200px);
    aspect-ratio: auto;
  }
  .sentinel.h {
    flex: 0 0 40px;
    display: flex;
    align-items: center;
    justify-content: center;
  }
  .empty {
    color: var(--secondary-text-color);
    font-size: 13px;
    display: flex;
    align-items: center;
    padding: 0 10px;
  }
  .empty.big {
    justify-content: center;
    padding: 40px;
  }

  /* ---------- gallery ---------- */
  .gallery {
    flex: 1;
    min-height: 0;
    overflow-y: auto;
    padding: 0 10px 10px;
    scrollbar-width: thin;
  }
  .filters {
    position: sticky;
    top: 0;
    z-index: 3;
    background: var(--card-background-color, var(--ha-card-background, #fff));
    padding: 8px 0 6px;
    display: flex;
    flex-direction: column;
    gap: 6px;
  }
  .chips {
    display: flex;
    gap: 6px;
    overflow-x: auto;
    scrollbar-width: none;
  }
  .chip {
    border: 1px solid var(--divider-color, rgba(127, 127, 127, 0.4));
    background: none;
    color: var(--primary-text-color);
    border-radius: 16px;
    padding: 4px 10px 4px 8px;
    display: inline-flex;
    align-items: center;
    gap: 5px;
    cursor: pointer;
    font-size: 13px;
    white-space: nowrap;
    flex-shrink: 0;
  }
  .chip ha-icon {
    --mdc-icon-size: 16px;
  }
  .chip.kind ha-icon {
    color: var(--c);
  }
  .chip.on {
    background: var(--primary-color, #03a9f4);
    border-color: var(--primary-color, #03a9f4);
    color: var(--text-primary-color, #fff);
  }
  .chip.kind.on {
    background: var(--c);
    border-color: var(--c);
  }
  .chip.kind.on ha-icon {
    color: #fff;
  }
  .day-head {
    font-weight: 600;
    font-size: 14px;
    margin: 12px 2px 8px;
    display: flex;
    align-items: baseline;
    gap: 8px;
    text-transform: capitalize;
  }
  .day-head span {
    font-weight: 400;
    font-size: 12px;
    color: var(--secondary-text-color);
  }
  .ggrid {
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(min(calc(var(--thumb-w, 200px) * 1.2), calc(50% - 4px)), 1fr));
    gap: 8px;
  }
  .sentinel {
    display: flex;
    justify-content: center;
    padding: 16px;
  }
  .more {
    border: 1px solid var(--divider-color);
    background: none;
    color: var(--primary-color);
    border-radius: 16px;
    padding: 6px 14px;
    cursor: pointer;
  }
  .end {
    text-align: center;
    color: var(--secondary-text-color);
    font-size: 12px;
    padding: 16px;
  }


  /* ---------- misc ---------- */
  .spinner {
    position: absolute;
    left: 50%;
    top: 50%;
    width: 36px;
    height: 36px;
    margin: -18px 0 0 -18px;
    border-radius: 50%;
    border: 3px solid rgba(255, 255, 255, 0.2);
    border-top-color: var(--primary-color, #03a9f4);
    animation: spin 0.9s linear infinite;
  }
  .spinner.small {
    position: static;
    width: 20px;
    height: 20px;
    margin: 0;
    border-color: rgba(127, 127, 127, 0.25);
    border-top-color: var(--primary-color, #03a9f4);
  }
  @keyframes spin {
    to {
      transform: rotate(360deg);
    }
  }
  .loading-bar {
    position: absolute;
    top: 0;
    left: 0;
    height: 2px;
    width: 30%;
    background: var(--primary-color, #03a9f4);
    animation: load 1.2s ease-in-out infinite;
    z-index: 9;
  }
  @keyframes load {
    0% {
      left: -30%;
    }
    100% {
      left: 100%;
    }
  }
  .error,
  .warn {
    padding: 16px;
    display: flex;
    gap: 10px;
    align-items: center;
    color: var(--error-color, #db4437);
  }
  .warn {
    color: var(--warning-color, #ffa600);
    font-size: 13px;
    padding: 8px 12px;
  }
  .warn.small {
    padding: 4px 2px 8px;
    align-items: flex-start;
  }
  .warn ha-icon {
    flex-shrink: 0;
    --mdc-icon-size: 18px;
  }
`;var Bt=6,Wt=15e3,x=class x extends E{constructor(){super(...arguments);this._failed=!1;this._visible=!1;this._queued=!1;this._holdingSlot=!1}static io(){return this._io||(this._io=new IntersectionObserver(e=>{for(let t of e){let s=t.target;s._visible=t.isIntersecting,t.isIntersecting?s._request():s._dequeue()}},{rootMargin:"150px"})),this._io}static pump(){for(;this._active<Bt&&this._queue.length;){let e=this._queue.shift();e._queued=!1,!(!e.isConnected||!e._visible)&&e._start()}}connectedCallback(){super.connectedCallback(),x.io().observe(this)}disconnectedCallback(){super.disconnectedCallback(),x.io().unobserve(this),this._dequeue(),this._release()}updated(e){e.has("path")&&this.path!==this._loadedFor&&(this._release(),this._src=void 0,this._failed=!1,this._loadedFor=void 0,this._visible&&this._request())}_request(){if(!this.path||this._loadedFor===this.path||this._queued||this._holdingSlot)return;let e=x._loaded.get(this.path);if(e){this._loadedFor=this.path,this._src=e;return}this._queued=!0,x._queue.push(this),x.pump()}_dequeue(){if(!this._queued)return;let e=x._queue,t=e.indexOf(this);t>=0&&e.splice(t,1),this._queued=!1}async _start(){if(!this.path||!x.signer)return;let e=this.path;this._loadedFor=e,this._holdingSlot=!0,x._active++,this._slotTimer=window.setTimeout(()=>this._release(),Wt);try{let t=await x.signer(e);this.path===e?this._src=t:this._release()}catch{this._failed=!0,this._release()}}_release(){clearTimeout(this._slotTimer),this._holdingSlot&&(this._holdingSlot=!1,x._active=Math.max(0,x._active-1),x.pump())}_onLoad(){this.path&&this._src&&x._loaded.set(this.path,this._src),this._release()}_onError(){this._failed=!0,this._release()}render(){return this._failed||!this.path?d`<div class="ph"><ha-icon icon="mdi:image-off-outline"></ha-icon></div>`:this._src?d`<img src=${this._src} alt="" draggable="false" decoding="async" @load=${this._onLoad} @error=${this._onError} />`:d`<div class="ph loading"></div>`}};x._queue=[],x._active=0,x._loaded=new Map,x.properties={path:{attribute:!1},_src:{state:!0},_failed:{state:!0}},x.styles=M`
    :host {
      display: block;
      position: relative;
      overflow: hidden;
      background: rgba(127, 127, 127, 0.15);
    }
    img {
      width: 100%;
      height: 100%;
      object-fit: cover;
      display: block;
    }
    .ph {
      width: 100%;
      height: 100%;
      display: flex;
      align-items: center;
      justify-content: center;
      color: var(--secondary-text-color);
    }
    .ph.loading {
      background: linear-gradient(90deg, rgba(127, 127, 127, 0.08), rgba(127, 127, 127, 0.2), rgba(127, 127, 127, 0.08));
      background-size: 200% 100%;
      animation: sh 1.4s linear infinite;
    }
    @keyframes sh {
      to {
        background-position: -200% 0;
      }
    }
  `;var le=x;customElements.get("upc-thumb")||customElements.define("upc-thumb",le);var H=6e4,q=60*H,xe=24*q,Fe=[H,2*H,5*H,10*H,15*H,30*H,q,2*q,3*q,6*q,12*q,xe],we=3*H,ft=7*xe,je=50,ce=class extends E{constructor(){super(...arguments);this.rows=[];this.events=[];this.top=Date.now();this.span=3*q;this.now=Date.now();this.playhead=null;this.selected=null;this.laneToggle=!1;this.allLanes=!1;this._h=400;this._w=300;this._hover=null;this._follow=!0;this._pointers=new Map;this._drag=null;this._clusters=new Map;this._previewToken=0;this._fmtCache=new Map}connectedCallback(){super.connectedCallback(),this._ro=new ResizeObserver(()=>{let e=this.renderRoot.querySelector(".track");if(!e)return;let t=e.getBoundingClientRect();Math.abs(t.height-this._h)>1&&(this._h=t.height),Math.abs(t.width-this._w)>1&&(this._w=t.width)}),this.updateComplete.then(()=>{let e=this.renderRoot.querySelector(".track");e&&this._ro?.observe(e)})}disconnectedCallback(){super.disconnectedCallback(),this._ro?.disconnect(),clearTimeout(this._rangeTimer),clearTimeout(this._previewTimer)}willUpdate(e){e.has("now")&&this._follow&&!this._drag&&(this.top=this.now+this.span*.04)}reveal(e,t=!1){let s=this.span*.1;(t||e>this.top-s||e<this.top-this.span+s)&&this._setRange(e+this.span/2,this.span)}_fmt(e){let t=JSON.stringify(e)+this.tz,s=this._fmtCache.get(t);return s||(s=new Intl.DateTimeFormat(this.i18n?.lang??"en",{...e,timeZone:this.tz}),this._fmtCache.set(t,s)),s}_setRange(e,t,s){t=Math.min(ft,Math.max(we,t));let n=Date.now()+t*.04;e>=n-t*.01?(e=n,this._follow=s??!0):this._follow=!1,this.top=e,this.span=t,clearTimeout(this._rangeTimer),this._rangeTimer=window.setTimeout(()=>{this.dispatchEvent(new CustomEvent("range-changed",{detail:{start:this.top-this.span,end:this.top,top:this.top,span:this.span},bubbles:!0,composed:!0}))},250)}_zoom(e,t=.5){let s=this.top-this.span*t,n=Math.min(ft,Math.max(we,this.span*e)),r=this._follow&&t<.15;this._setRange(r?Date.now()+n*.04:s+n*t,n)}_goNow(){this._setRange(Date.now()+this.span*.04,this.span,!0)}_y(e){return(this.top-e)/this.span*this._h}_frac(e){let s=this.renderRoot.querySelector(".track").getBoundingClientRect();return Math.min(1,Math.max(0,(e-s.top)/s.height))}_hit(e){let t,s;for(let n of e.composedPath())if(n instanceof HTMLElement&&(!s&&n.classList.contains("card")&&(s=n.dataset.key),!t&&n.classList.contains("lane")&&(t=n.dataset.row),n.classList.contains("track")))break;return{row:t??(this.rows.length===1?this.rows[0].id:void 0),clusterKey:s}}_onWheel(e){if(e.preventDefault(),this._hover=null,this._preview=void 0,e.ctrlKey||e.metaKey){this._zoom(Math.exp(e.deltaY*.01),this._frac(e.clientY));return}let t=e.deltaMode===1?e.deltaY*16:e.deltaY;this._setRange(this.top-t/this._h*this.span,this.span)}_onPointerDown(e){if(e.target.closest(".ctl"))return;let t=this._hit(e);if(e.currentTarget.setPointerCapture(e.pointerId),this._pointers.set(e.pointerId,{y:e.clientY}),this._pointers.size===2){let[s,n]=[...this._pointers.values()];this._drag={y:(s.y+n.y)/2,top:this.top,moved:!0,pinch:Math.abs(s.y-n.y),span:this.span}}else this._drag={y:e.clientY,top:this.top,moved:!1,...t}}_onPointerMove(e){this._pointers.has(e.pointerId)&&this._pointers.set(e.pointerId,{y:e.clientY});let t=this._drag;if(t&&this._pointers.size){if(t.pinch!==void 0&&this._pointers.size===2){let[n,r]=[...this._pointers.values()],l=Math.max(10,Math.abs(n.y-r.y)),a=(t.span??this.span)*(t.pinch/l),c=this._frac((n.y+r.y)/2),p=t.top-(t.span??this.span)*c;this._setRange(p+a*c,a);return}let s=e.clientY-t.y;if(Math.abs(s)>5&&(t.moved=!0),t.moved){this._setRange(t.top+s/this._h*this.span,this.span),this._hover=null;return}}e.pointerType==="mouse"&&this._updateHover(e)}_onPointerUp(e){let t=this._drag;if(this._pointers.delete(e.pointerId),this._pointers.size||(this._drag=null,!t||t.moved))return;let s=this.top-this._frac(e.clientY)*this.span;if(t.clusterKey){let n=this._clusters.get(t.clusterKey);if(n){if(n.items.length===1||this.span<=we*1.01)this._emit("event-click",{event:n.items[0]});else{let r=Math.min(...n.items.map(c=>c.start)),l=Math.max(...n.items.map(c=>c.end)),a=Math.max(we,(l-r)*1.6);this._setRange(l+a*.2,a)}return}}s>Date.now()||!t.row||this._emit("seek",{time:s,camera:t.row})}_emit(e,t){this.dispatchEvent(new CustomEvent(e,{detail:t,bubbles:!0,composed:!0}))}_onLeave(){this._hover=null,this._preview=void 0,clearTimeout(this._previewTimer)}_updateHover(e){let t=this._frac(e.clientY),s=this.top-t*this.span,n=this._hit(e),r=n.clusterKey?this._clusters.get(n.clusterKey):void 0,l=this._hover;if(this._hover={y:t*this._h,t:s,row:n.row,cluster:r},(l?.row!==n.row||r)&&(this._preview=void 0),clearTimeout(this._previewTimer),this.previewFn&&n.row&&!r&&s<Date.now()){let a=++this._previewToken,c=n.row;this._previewTimer=window.setTimeout(async()=>{let p=await this.previewFn(c,s).catch(()=>{});a===this._previewToken&&(this._preview=p)},400)}}_ticks(){let e=this._h/this.span,t=Fe.find(h=>h*e>=46)??Fe[Fe.length-1],s=this.tz??Intl.DateTimeFormat().resolvedOptions().timeZone,n=this.top-this.span,r=ie(n,s),l=Math.ceil((n+r)/t)*t-r,a=[],c=this._fmt({hour:"2-digit",minute:"2-digit",hourCycle:"h23"}),p=this._fmt({weekday:"short",day:"numeric"});for(let h=l;h<=this.top;h+=t){let _=(h+ie(h,s))%xe===0;a.push({t:h,label:_||t>=xe?p.format(h):c.format(h),major:_})}return a}_laneClusters(e,t){let s=[...e].sort((l,a)=>a.end-l.end),n=[],r;for(let l of s){let a=this._y(l.end),c=this._y(l.start)-a;if(r&&a<r.top+r.height+3){r.items.push(l);continue}r={top:a,height:Math.max(t,Math.min(c,t*3)),items:[l]},n.push(r)}for(let l of n)l.items.length>1&&(l.height=t);return n}render(){let e=this.top-this.span,t=this._ticks(),n=Math.max(60,this._w-je)/Math.max(1,this.rows.length),r=n>=200,l=r?62:Math.round(Math.min(84,Math.max(34,(n-12)*.5625))),a=l*3*(this.span/this._h),c=this.events.filter(g=>g.end>=e-a&&g.start<=this.top+a);this._clusters.clear();let p=this._fmt({weekday:"long",day:"numeric",month:"long"}),h=this._fmt({hour:"2-digit",minute:"2-digit",hourCycle:"h23"}),_=this._fmt({hour:"2-digit",minute:"2-digit",second:"2-digit",hourCycle:"h23"}),v=this._y(this.now),u=this._hover,b=u?.row?this.rows.find(g=>g.id===u.row):void 0;return d`
      <div class="head">
        <span class="day">${p.format(this._follow?this.now:this.top-this.span/2)}</span>
        <span class="sp"></span>
        ${this.laneToggle?d`<button class="ctl ${this.allLanes?"on":""}" title=${this.i18n.all_cameras}
              @click=${()=>this._emit("toggle-lanes",{})}><ha-icon icon="mdi:view-column-outline"></ha-icon></button>`:m}
        <button class="ctl" title=${this.i18n.zoom_out} @click=${()=>this._zoom(2,this._follow?0:.5)}><ha-icon icon="mdi:magnify-minus-outline"></ha-icon></button>
        <button class="ctl" title=${this.i18n.zoom_in} @click=${()=>this._zoom(.5,this._follow?0:.5)}><ha-icon icon="mdi:magnify-plus-outline"></ha-icon></button>
        <button class="ctl now ${this._follow?"on":""}" title=${this.i18n.now} @click=${this._goNow}><ha-icon icon="mdi:arrow-collapse-up"></ha-icon>${this.i18n.now}</button>
      </div>
      ${this.rows.length>1?d`<div class="lane-heads" style="padding-left:${je}px">
            ${this.rows.map(g=>d`<span title=${g.name}><i style="background:${g.color}"></i>${g.name}</span>`)}
          </div>`:m}
      <div
        class="track"
        @wheel=${this._onWheel}
        @pointerdown=${this._onPointerDown}
        @pointermove=${this._onPointerMove}
        @pointerup=${this._onPointerUp}
        @pointercancel=${this._onPointerUp}
        @pointerleave=${this._onLeave}
      >
        ${t.map(g=>d`<div class="tick ${g.major?"major":""}" style="top:${this._y(g.t)}px">
            <span>${g.label}</span>
          </div>`)}
        ${v>0?d`<div class="future" style="height:${Math.min(this._h,v)}px"></div>`:m}
        <div class="lanes" style="left:${je}px">
          ${this.rows.map((g,C)=>{let $=c.filter(f=>f.camera===g.id),k=this._laneClusters($,l);return d`<div class="lane" data-row=${g.id} style="left:${C*n}px;width:${n}px">
              ${$.map(f=>{let w=this._y(f.end),A=this._y(f.start);return d`<div class="bar" style="top:${w}px;height:${Math.max(3,A-w)}px;--c:${I[f.primary]}"></div>`})}
              ${k.map((f,w)=>{let A=`${g.id}|${w}`;this._clusters.set(A,f);let S=f.items[0],z=f.items.some(T=>T.id===this.selected),P=S.kinds.filter(T=>T!=="motion"||S.kinds.length===1);return d`<div
                  class="card ${r?"wide":""} ${z?"sel":""} ${S.ongoing?"ongoing":""}"
                  data-key=${A}
                  style="top:${f.top}px;height:${f.height}px;--c:${I[S.primary]}"
                >
                  <upc-thumb .path=${S.thumb} style=${r?`width:${Math.round(l*1.7778)}px`:""}></upc-thumb>
                  ${r?d`<div class="meta">
                        <b>${_.format(S.start)}</b>
                        <span class="k">${P.map(T=>d`<span class="ki" style="color:${I[T]}"><ha-icon icon=${O[T]}></ha-icon></span>`)}
                          ${P.map(T=>this.i18n.kind[T]).join(", ")}</span>
                        <span class="d">${S.ongoing?d`<em>${this.i18n.ongoing}</em>`:be(S.end-S.start)}</span>
                      </div>`:d`<span class="ov-k">${P.slice(0,2).map(T=>d`<i style="background:${I[T]}"><ha-icon icon=${O[T]}></ha-icon></i>`)}</span>
                        <span class="ov-t">${h.format(S.start)}</span>`}
                  ${f.items.length>1?d`<span class="count">+${f.items.length-1}</span>`:m}
                  ${S.ongoing?d`<span class="live">●</span>`:m}
                </div>`})}
            </div>`})}
        </div>
        ${this.playhead!=null&&this.playhead<=this.top&&this.playhead>=e?d`<div class="playhead" style="top:${this._y(this.playhead)}px"><span>${_.format(this.playhead)}</span></div>`:m}
        ${u?d`<div class="hover-line" style="top:${u.y}px"><span>${_.format(u.t)}</span></div>
              ${u.cluster||this._preview&&b?d`<div class="tip" style="top:${Math.min(u.y+10,this._h-150)}px">
                    ${u.cluster?d`<upc-thumb .path=${u.cluster.items[0].thumb}></upc-thumb>
                          <div class="tip-text">
                            <b>${u.cluster.items[0].kinds.map(g=>this.i18n.kind[g]).join(", ")}</b>
                            ${u.cluster.items.length>1?d` · +${u.cluster.items.length-1}`:m}<br />
                            ${p.format(u.cluster.items[0].start)} ${_.format(u.cluster.items[0].start)}
                          </div>`:d`<img src=${this._preview} alt="" />
                          <div class="tip-text">${b.name} · ${_.format(u.t)}</div>`}
                  </div>`:m}`:m}
      </div>
    `}};ce.properties={rows:{attribute:!1},events:{attribute:!1},top:{type:Number},span:{type:Number},now:{type:Number},playhead:{attribute:!1},selected:{attribute:!1},tz:{attribute:!1},i18n:{attribute:!1},previewFn:{attribute:!1},laneToggle:{attribute:!1},allLanes:{type:Boolean},_h:{state:!0},_w:{state:!0},_hover:{state:!0},_preview:{state:!0},_follow:{state:!0}},ce.styles=M`
    :host {
      display: flex;
      flex-direction: column;
      min-height: 0;
      user-select: none;
      -webkit-user-select: none;
      background: var(--upc-timeline-bg, var(--card-background-color));
    }
    .head {
      display: flex;
      align-items: center;
      gap: 2px;
      padding: 4px 6px 4px 10px;
      border-bottom: 1px solid var(--divider-color, rgba(127, 127, 127, 0.2));
      min-height: 36px;
      box-sizing: border-box;
    }
    .day {
      font-weight: 600;
      font-size: 13px;
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
      text-transform: capitalize;
    }
    .sp {
      flex: 1;
    }
    .ctl {
      border: none;
      background: none;
      color: var(--secondary-text-color);
      cursor: pointer;
      height: 28px;
      min-width: 28px;
      border-radius: 14px;
      display: inline-flex;
      align-items: center;
      justify-content: center;
      gap: 3px;
      font: inherit;
      font-size: 12px;
      padding: 0 4px;
    }
    .ctl:hover {
      background: rgba(127, 127, 127, 0.15);
      color: var(--primary-text-color);
    }
    .ctl.on {
      color: var(--primary-color);
    }
    .ctl.now {
      padding: 0 8px 0 6px;
      border: 1px solid var(--divider-color, rgba(127, 127, 127, 0.3));
    }
    .ctl ha-icon {
      --mdc-icon-size: 18px;
    }
    .lane-heads {
      display: flex;
      border-bottom: 1px solid var(--divider-color, rgba(127, 127, 127, 0.2));
    }
    .lane-heads span {
      flex: 1;
      min-width: 0;
      font-size: 11px;
      padding: 4px 6px;
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
      display: flex;
      align-items: center;
      gap: 4px;
    }
    .lane-heads i {
      width: 8px;
      height: 8px;
      border-radius: 50%;
      flex-shrink: 0;
    }
    .track {
      position: relative;
      flex: 1;
      min-height: 0;
      overflow: hidden;
      cursor: grab;
      touch-action: none;
    }
    .track:active {
      cursor: grabbing;
    }
    .tick {
      position: absolute;
      left: 0;
      right: 0;
      height: 0;
      border-top: 1px dashed rgba(127, 127, 127, 0.18);
      pointer-events: none;
    }
    .tick span {
      position: absolute;
      left: 6px;
      top: -8px;
      font-size: 11px;
      color: var(--secondary-text-color);
      background: var(--upc-timeline-bg, var(--card-background-color));
      padding-right: 3px;
      font-variant-numeric: tabular-nums;
    }
    .tick.major {
      border-top: 1px solid rgba(127, 127, 127, 0.5);
    }
    .tick.major span {
      font-weight: 700;
      color: var(--primary-text-color);
      text-transform: capitalize;
    }
    .future {
      position: absolute;
      left: 0;
      right: 0;
      top: 0;
      background: repeating-linear-gradient(
        -45deg,
        rgba(127, 127, 127, 0.08),
        rgba(127, 127, 127, 0.08) 4px,
        transparent 4px,
        transparent 8px
      );
      border-bottom: 2px solid var(--error-color, #db4437);
      pointer-events: none;
    }
    .lanes {
      position: absolute;
      top: 0;
      bottom: 0;
      right: 0;
    }
    .lane {
      position: absolute;
      top: 0;
      bottom: 0;
      border-left: 1px solid rgba(127, 127, 127, 0.12);
    }
    .bar {
      position: absolute;
      left: 2px;
      width: 4px;
      border-radius: 2px;
      background: var(--c);
      pointer-events: none;
    }
    .card {
      position: absolute;
      left: 9px;
      right: 5px;
      border-radius: 6px;
      overflow: hidden;
      background: #111;
      color: #fff;
      cursor: pointer;
      box-shadow: 0 1px 4px rgba(0, 0, 0, 0.35);
      border-left: 3px solid var(--c);
      box-sizing: border-box;
      transition: transform 0.12s;
      display: flex;
    }
    .card:hover {
      transform: translateX(-2px);
      z-index: 3;
    }
    .card upc-thumb {
      flex: 1;
      height: 100%;
    }
    .card.wide {
      background: var(--secondary-background-color, rgba(127, 127, 127, 0.12));
      color: var(--primary-text-color);
      align-items: stretch;
    }
    .card.wide upc-thumb {
      flex: none;
      height: 100%;
      max-height: 62px;
    }
    .card.sel {
      outline: 2px solid var(--primary-color, #03a9f4);
      outline-offset: 1px;
      z-index: 4;
    }
    .card.ongoing {
      box-shadow: 0 0 0 2px var(--error-color, #db4437);
    }
    .meta {
      display: flex;
      flex-direction: column;
      justify-content: center;
      gap: 1px;
      padding: 0 8px;
      font-size: 12px;
      min-width: 0;
    }
    .meta b {
      font-variant-numeric: tabular-nums;
    }
    .meta .k {
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
      display: flex;
      align-items: center;
      gap: 2px;
    }
    .meta .k ha-icon {
      --mdc-icon-size: 14px;
    }
    .meta .ki {
      display: inline-flex;
      flex-shrink: 0;
    }
    .meta .d {
      color: var(--secondary-text-color);
      font-variant-numeric: tabular-nums;
    }
    .meta em {
      color: var(--error-color, #db4437);
      font-style: normal;
      font-weight: 600;
    }
    .ov-k {
      position: absolute;
      top: 3px;
      right: 3px;
      display: flex;
      gap: 2px;
    }
    .ov-k i {
      width: 16px;
      height: 16px;
      border-radius: 50%;
      display: inline-flex;
      align-items: center;
      justify-content: center;
    }
    .ov-k ha-icon {
      --mdc-icon-size: 11px;
      color: #fff;
    }
    .ov-t {
      position: absolute;
      left: 4px;
      bottom: 2px;
      font-size: 10px;
      font-weight: 600;
      text-shadow: 0 1px 2px #000;
    }
    .count {
      position: absolute;
      right: 4px;
      bottom: 3px;
      font-size: 11px;
      font-weight: 700;
      padding: 0 5px;
      border-radius: 8px;
      background: rgba(0, 0, 0, 0.7);
      color: #fff;
    }
    .live {
      position: absolute;
      left: 6px;
      top: 2px;
      color: var(--error-color, #f44336);
      font-size: 12px;
      animation: pulse 1.4s infinite;
    }
    @keyframes pulse {
      50% {
        opacity: 0.25;
      }
    }
    .playhead,
    .hover-line {
      position: absolute;
      left: 0;
      right: 0;
      height: 0;
      pointer-events: none;
      z-index: 5;
    }
    .playhead {
      border-top: 2px solid var(--primary-color, #03a9f4);
    }
    .hover-line {
      border-top: 1px solid var(--primary-text-color);
      opacity: 0.8;
    }
    .playhead span,
    .hover-line span {
      position: absolute;
      left: 2px;
      top: -9px;
      font-size: 10px;
      padding: 1px 4px;
      border-radius: 4px;
      font-variant-numeric: tabular-nums;
      color: #fff;
      background: var(--primary-color, #03a9f4);
    }
    .hover-line span {
      background: #333;
    }
    .tip {
      position: absolute;
      right: 8px;
      width: 210px;
      z-index: 6;
      pointer-events: none;
      background: var(--card-background-color, #222);
      border-radius: 8px;
      overflow: hidden;
      box-shadow: 0 3px 12px rgba(0, 0, 0, 0.45);
      font-size: 12px;
    }
    .tip img,
    .tip upc-thumb {
      display: block;
      width: 100%;
      aspect-ratio: 16 / 9;
      object-fit: cover;
    }
    .tip-text {
      padding: 6px 8px;
    }
  `;customElements.get("upc-timeline")||customElements.define("upc-timeline",ce);var Yt=o=>[{name:"cameras",selector:{entity:{multiple:!0,filter:{domain:"camera",integration:"unifiprotect"}}}},{type:"grid",name:"",schema:[{name:"view",selector:{select:{mode:"dropdown",options:[{value:"live",label:"Live"},{value:"overview",label:o?"Overzicht (alle camera's)":"Overview (all cameras)"},{value:"gallery",label:o?"Gebeurtenissen":"Events"}]}}},{name:"aspect_ratio",selector:{text:{}}},{name:"show_carousel",selector:{boolean:{}}},{name:"show_timeline",selector:{boolean:{}}},{name:"height",selector:{text:{}}},{name:"max_height",selector:{text:{}}},{name:"timeline_width",selector:{number:{min:200,max:800,mode:"box",unit_of_measurement:"px"}}},{name:"thumbnail_size",selector:{number:{min:100,max:480,mode:"box",unit_of_measurement:"px"}}},{name:"timeline_hours",selector:{number:{min:1,max:72,mode:"box",unit_of_measurement:"h"}}},{name:"recording_window",selector:{number:{min:1,max:60,mode:"box",unit_of_measurement:"min"}}},{name:"clip_padding",selector:{number:{min:0,max:30,mode:"box",unit_of_measurement:"s"}}},{name:"max_days",selector:{number:{min:1,max:365,mode:"box",unit_of_measurement:"d"}}},{name:"refresh_interval",selector:{number:{min:0,max:600,mode:"box",unit_of_measurement:"s"}}},{name:"title",selector:{text:{}}},{name:"live_provider",selector:{select:{mode:"dropdown",options:[{value:"auto",label:o?"Automatisch (HA-stream, of go2rtc als stream is ingesteld)":"Auto"},{value:"webrtc",label:o?"WebRTC Camera-integratie (go2rtc add-on)":"WebRTC Camera integration (go2rtc add-on)"},{value:"ha",label:o?"Altijd HA-stream":"Always HA stream"}]}}},{name:"go2rtc_url",selector:{text:{}}},{name:"use_history",selector:{boolean:{}}}]}],Gt={cameras:["Cameras","Camera's"],view:["Default view","Standaardweergave"],aspect_ratio:["Aspect ratio","Beeldverhouding"],show_carousel:["Show event thumbnails","Toon miniaturen"],show_timeline:["Show timeline","Toon tijdlijn"],timeline_hours:["Timeline span","Tijdlijn bereik"],recording_window:["Recording segment length","Lengte opnamesegment"],clip_padding:["Clip padding","Marge rond clip"],max_days:["Max days back","Max dagen terug"],refresh_interval:["Refresh interval (0 = off)","Verversen (0 = uit)"],title:["Title (optional)","Titel (optioneel)"],height:["Fixed height (e.g. 70vh, 640px)","Vaste hoogte (bijv. 70vh, 640px)"],max_height:["Max height (default 80vh)","Max hoogte (standaard 80vh)"],timeline_width:["Timeline width","Breedte tijdlijn"],thumbnail_size:["Thumbnail size","Grootte miniaturen"],go2rtc_url:["go2rtc URL (only for a standalone go2rtc)","go2rtc-URL (alleen voor losse go2rtc)"],live_provider:["Live video","Live beeld"],use_history:["Use sensor history (ongoing + over-limit events)","Sensorhistorie gebruiken (lopende + extra events)"]},de=class extends E{constructor(){super(...arguments);this._computeLabel=e=>{let t=Gt[e.name];return t?t[this._nl?1:0]:e.name}}setConfig(e){this._config=e}get _nl(){return oe(this.hass?.locale?.language??this.hass?.language).lang.startsWith("nl")}_changed(e){let t={...e.detail.value},s=new Map((this._config?.cameras??[]).filter(n=>typeof n!="string").map(n=>[n.entity,n]));t.cameras=(t.cameras??[]).map(n=>s.get(n)??n),this.dispatchEvent(new CustomEvent("config-changed",{detail:{config:t},bubbles:!0,composed:!0}))}render(){if(!this.hass||!this._config)return d``;let e={show_carousel:!0,show_timeline:!0,use_history:!0,view:"live",...this._config,cameras:(this._config.cameras??[]).map(t=>typeof t=="string"?t:t.entity)};return d`<ha-form
      .hass=${this.hass}
      .data=${e}
      .schema=${Yt(this._nl)}
      .computeLabel=${this._computeLabel}
      @value-changed=${this._changed}
    ></ha-form>`}};de.properties={hass:{attribute:!1},_config:{state:!0}},de.styles=M`
    :host {
      display: block;
    }
  `;customElements.get("unifi-protect-card-editor")||customElements.define("unifi-protect-card-editor",de);var Jt="0.2.2",Ke=36e5;console.info(`%c UNIFI-PROTECT-CARD %c v${Jt} `,"color:#fff;background:#006fff;font-weight:700","color:#006fff");function $e(o){return typeof o=="string"?{entity:o}:o}function _t(o,i){if(!o)return i;let e=/^([\d.]+)\s*(px|vh)?$/.exec(o.trim());if(!e)return i;let t=parseFloat(e[1]);return e[2]==="vh"?window.innerHeight*t/100:t}var he=class extends E{constructor(){super(...arguments);this._api=new re;this._i18n=oe("en");this._media="live";this._view="live";this._camera="";this._navList=[];this._clipBase=0;this._videoError=!1;this._playhead=null;this._filters=new Set;this._galleryCam="all";this._ready=!1;this._ver=0;this._camMenu=!1;this._loadingOlder=!1;this._endReached=!1;this._width=0;this._dlProgress=null;this._recPaused=!1;this._rate=1;this._showTimeline=!0;this._allLanes=!1;this._now=Date.now();this._fullscreen=!1;this._galleryLimit=120;this._carouselLimit=60;this._evCache=new Map;this._evCacheVer="";this._fmtCache=new Map;this._tlTop=Date.now();this._tlSpan=3*Ke;this._initStarted=!1;this._liveEls=new Map;this._playToken=0;this._sentinelVisible=new Set;this._onFs=()=>{this._fullscreen=document.fullscreenElement===this};this._onWinResize=()=>this.requestUpdate();this._passesFilter=e=>this._filters.size===0||e.kinds.some(t=>this._filters.has(t));this._previewFn=async(e,t)=>{let s=this._cam(e);if(!s)return;let n=this._api.snapshotPath(s,t,420);return n?this._api.sign(n,300):void 0}}static getConfigElement(){return document.createElement("unifi-protect-card-editor")}static getStubConfig(e){return{cameras:Object.values(e.entities??{}).filter(s=>s.platform==="unifiprotect"&&s.entity_id.startsWith("camera.")&&!s.hidden).map(s=>s.entity_id).filter(s=>!/package|insecure|_medium|_low/.test(s)).slice(0,4)}}setConfig(e){if(!e||!Array.isArray(e.cameras))throw new Error("cameras: list of camera entities is required");let t=this._config?JSON.stringify(this._config.cameras)+this._config.go2rtc_url:void 0;this._config={view:"live",show_carousel:!0,show_timeline:!0,timeline_hours:2,thumbnail_size:200,recording_window:10,clip_padding:3,clip_download_limit:300,max_days:30,refresh_interval:30,aspect_ratio:"16:9",use_history:!0,...e},this._tlSpan=(this._config.timeline_hours??2)*Ke,this._tlTop=Date.now()+this._tlSpan*.04,this._filters=new Set(e.default_filters??[]),this._view=this._config.view??"live",this._showTimeline=this._config.show_timeline!==!1;let s=e.cameras[0];this._camera=s?$e(s).entity:"",t!==void 0&&t!==JSON.stringify(e.cameras)+e.go2rtc_url&&(this._initStarted=!1,this._ready=!1,this._api=new re,this._liveEls.clear(),this._hass&&(this.hass=this._hass)),this._api.useHistory=this._config.use_history!==!1}getCardSize(){return 10}getGridOptions(){return{columns:"full",min_columns:6,rows:"auto"}}set hass(e){let t=!this._hass;this._hass=e,this._api.hass=e,le.signer=n=>this._api.sign(n);let s=e.locale?.language??e.language;(t||s!==this._i18n.lang)&&(this._i18n=oe(s),this.requestUpdate());for(let n of this._liveEls.values())n instanceof V&&(n.hass=e);if(!this._initStarted&&this._config)this._init();else if(this._ready){let n=this._api.updateLive();n.changed&&this._ver++,n.ended&&(clearTimeout(this._endedTimer),this._endedTimer=window.setTimeout(async()=>{await this._api.refreshToday(),this._ver++},15e3))}}get hass(){return this._hass}connectedCallback(){super.connectedCallback(),this._startRefresh(),this._tickTimer=window.setInterval(()=>{if(document.hidden)return;this._now=Date.now();let e=this._timeline();e&&(e.now=this._now),this._api.hasOngoing()&&this.requestUpdate()},3e3),this._ro=new ResizeObserver(e=>{let t=e[0]?.contentRect.width;t&&Math.abs(t-this._width)>2&&(this._width=t)}),this._ro.observe(this),document.addEventListener("fullscreenchange",this._onFs),window.addEventListener("resize",this._onWinResize)}disconnectedCallback(){super.disconnectedCallback(),clearInterval(this._refreshTimer),clearInterval(this._tickTimer),clearTimeout(this._endedTimer),this._io?.disconnect(),this._io=void 0,this._ro?.disconnect(),this._abort?.abort(),document.removeEventListener("fullscreenchange",this._onFs),window.removeEventListener("resize",this._onWinResize)}_startRefresh(){clearInterval(this._refreshTimer);let e=this._config?.refresh_interval??30;e<=0||(this._refreshTimer=window.setInterval(async()=>{!this._ready||document.hidden||(await this._api.refreshToday(),this._ver++)},e*1e3))}async _init(){if(!(!this._hass||!this._config)){if(this._initStarted=!0,this._error=void 0,!this._config.cameras.length){this._error=this._i18n.no_cameras;return}try{await this._api.discover(this._config.cameras),this._ready=!0,await this._api.loadDayAll(this._api.todayKey()),this._ver++,await this._api.loadOlder(),this._ver++}catch(e){this._error=e instanceof ne?e.message:String(e?.message??e)}this._startRefresh()}}_liveUrl(e,t){if((e.live_provider??this._config.live_provider??"auto")==="webrtc"){let l=t?e.grid_stream??e.stream:e.stream;if(l)return`/api/webrtc/ws?url=${encodeURIComponent(l)}`;let a=t?e.grid_entity??e.entity:e.entity;return`/api/webrtc/ws?entity=${encodeURIComponent(a)}`}let n=t?e.grid_live_url??e.live_url:e.live_url;if(n)return n;let r=t?e.grid_stream??e.stream:e.stream;if(r&&this._config.go2rtc_url)return`${this._config.go2rtc_url.replace(/\/$/,"")}/api/ws?src=${encodeURIComponent(r)}`}async _resolveWs(e){if(/^wss?:\/\//i.test(e))return e;if(/^https?:\/\//i.test(e))return e.replace(/^http/i,"ws");let t=await this._api.sign(e,60),s=new URL(t,window.location.href);return s.protocol=s.protocol==="https:"?"wss:":"ws:",s.toString()}_liveEl(e,t){if(!this._hass||!e)return;let s=`${e}|${t?"g":"m"}`,n=this._liveEls.get(s);if(n)return n;let r=this._api.camera(e)?.opts??$e(this._config.cameras.find(c=>$e(c).entity===e)??e),l=r.live_provider??this._config.live_provider??"auto",a=this._liveUrl(r,t);if(l!=="ha"&&a){let c=document.createElement("upc-go2rtc");c.resolve=()=>this._resolveWs(a),c.modes=this._config.live_modes?.length?this._config.live_modes:["webrtc","mse"],c.fit=t?"cover":"contain",n=c}else{let c=document.createElement("upc-ha-live");c.entity=t?r.grid_entity??e:e,c.fit=t?"cover":"contain",c.mode=t&&!this._config.grid_live?"snapshot":"stream",c.interval=this._config.snapshot_interval??3,c.hass=this._hass,n=c}return this._liveEls.set(s,n),n}updated(e){this._observeSentinels(),e.has("_event")&&this._event&&this.renderRoot.querySelector(`.carousel [data-id="${CSS.escape(this._event.id)}"]`)?.scrollIntoView({block:"nearest",inline:"center",behavior:"smooth"})}_observeSentinels(){this._io||(this._io=new IntersectionObserver(e=>{for(let t of e){let s=t.target.dataset.sentinel;t.isIntersecting?(this._sentinelVisible.add(s),this._onSentinel(s)):this._sentinelVisible.delete(s)}},{rootMargin:"200px"})),this._io.disconnect(),this._sentinelVisible.clear(),this.renderRoot.querySelectorAll("[data-sentinel]").forEach(e=>this._io.observe(e))}_onSentinel(e){if(e==="gallery"&&this._cameraEvents(this._galleryCam).length>this._galleryLimit){this._galleryLimit+=120;return}if(e==="carousel"){let t=this._view==="overview"?"all":this._camera;if(this._cameraEvents(t).length>this._carouselLimit){this._carouselLimit+=60;return}}this._loadOlder()}async _loadOlder(){if(!(this._loadingOlder||this._endReached||!this._ready)){this._loadingOlder=!0;try{let e=await this._api.loadOlder(),t=K(this._api.todayKey(),-(this._config.max_days??30));y(e)<=y(t)&&(this._endReached=!0),this._ver++}finally{this._loadingOlder=!1}await this.updateComplete,this._sentinelVisible.size&&!this._endReached&&setTimeout(()=>this._sentinelVisible.forEach(e=>this._onSentinel(e)),150)}}get _camIds(){return this._config.cameras.map(e=>$e(e).entity)}_cameraEvents(e){let t=`${this._api.version}|${this._api.hasOngoing()?Math.floor(Date.now()/5e3):0}|${[...this._filters].join(",")}`;t!==this._evCacheVer&&(this._evCache.clear(),this._evCacheVer=t);let s=this._evCache.get(e);return s||(s=this._api.sortedEvents(n=>(e==="all"||n.camera===e)&&this._passesFilter(n)),this._evCache.set(e,s)),s}_camName(e){return this._api.camera(e)?.name??this._hass?.states[e]?.attributes.friendly_name??e}_cam(e){return this._api.camera(e)}_fmt(e,t){let s=this._hass?.locale?.time_zone==="server"?this._hass.config.time_zone:void 0,n=`${this._i18n.lang}|${s}|${JSON.stringify(t)}`,r=this._fmtCache.get(n);return r||(r=new Intl.DateTimeFormat(this._i18n.lang,{...t,timeZone:s}),this._fmtCache.set(n,r)),r.format(e)}_time(e,t=!1){return this._fmt(e,{hour:"2-digit",minute:"2-digit",...t?{second:"2-digit"}:{},hourCycle:"h23"})}_dayLabel(e){let t=y(R(e,this._api.tz)),s=this._api.todayKey();return t===y(s)?this._i18n.today:t===y(K(s,-1))?this._i18n.yesterday:this._fmt(e,{weekday:"long",day:"numeric",month:"long"})}_ongoingFor(e){if(this._api.hasOngoing())return this._api.allEvents().find(t=>t.ongoing&&t.camera===e)}_setCamera(e){this._camMenu=!1,this._camera=e,(this._view!=="live"||this._media!=="live")&&(this._view="live",this._goLive())}_goLive(){this._playToken++,this._releaseBlob(),this._media="live",this._view==="gallery"&&(this._view="live"),this._event=void 0,this._rec=void 0,this._videoSrc=void 0,this._videoError=!1,this._playhead=null}_timeline(){return this.renderRoot?.querySelector("upc-timeline")}_releaseBlob(){this._abort?.abort(),this._abort=void 0,this._blobUrl&&URL.revokeObjectURL(this._blobUrl),this._blobUrl=void 0,this._dlProgress=null}async _loadClip(e,t){let s=new AbortController;this._abort=s,this._dlProgress=0;let n=await fetch(e,{signal:s.signal,credentials:"same-origin"});if(!n.ok||!n.body)throw new Error(`HTTP ${n.status}`);let r=parseInt(n.headers.get("Content-Length")??"0",10),l=n.body.getReader(),a=[],c=0,p=0;for(;;){let{done:h,value:_}=await l.read();if(h)break;if(a.push(_),c+=_.length,t!==this._playToken){s.abort();return}let v=performance.now();r&&v-p>100&&(this._dlProgress=c/r,p=v)}t===this._playToken&&(this._blobUrl=URL.createObjectURL(new Blob(a,{type:"video/mp4"})),this._dlProgress=null,this._videoSrc=this._blobUrl)}async _playEvent(e,t){let s=(this._config.clip_padding??3)*1e3;if(e.ongoing){this._navList=t??this._cameraEvents(e.camera),await this._playRecording(e.camera,e.start-s),this._event=e;return}let n=this._cam(e.camera);if(!n)return;let r=++this._playToken;this._releaseBlob(),this._navList=t??this._cameraEvents(e.camera),this._camera=e.camera,this._event=e,this._rec=void 0,this._media="clip",this._view!=="live"&&(this._view="live"),this._videoError=!1,this._videoSrc=void 0,this._clipBase=e.start-s,this._playhead=e.start;let l=this._api.videoPath(n,e.start-s,e.end+s);if(await this.updateComplete,this._timeline()?.reveal(e.start),!l){this._videoError=!0;return}try{let a=await this._api.sign(l,3600);if(r!==this._playToken)return;let c=(this._config.clip_download_limit??300)*1e3;e.end-e.start+2*s<=c?await this._loadClip(a,r):this._videoSrc=a}catch(a){if(a?.name==="AbortError")return;r===this._playToken&&(this._dlProgress=null,this._videoError=!0)}}async _playRecording(e,t){let s=this._cam(e);if(!s)return;let n=Date.now(),r=this.renderRoot.querySelector("video.main-video");if(this._media==="recording"&&this._rec?.camera===e&&r&&!this._videoError){let p=(t-this._rec.segStart)/1e3;for(let h=0;h<r.seekable.length;h++)if(p>=r.seekable.start(h)&&p<=r.seekable.end(h)&&r.seekable.end(h)>0){r.currentTime=p,this._playhead=t;return}}let l=Math.min(t+(this._config.recording_window??10)*6e4,n-3e3);if(l-t<5e3){this._camera=e,this._view="live",this._goLive();return}let a=++this._playToken;this._releaseBlob(),this._camera=e,this._event=void 0,this._media="recording",this._view!=="live"&&(this._view="live"),this._rec={camera:e,segStart:t,segEnd:l,seekTo:0},this._clipBase=t,this._playhead=t,this._videoError=!1,this._videoSrc=void 0,this._recPaused=!1;let c=this._api.videoPath(s,t,l);if(!c){this._videoError=!0;return}try{let p=await this._api.sign(c,3600);a===this._playToken&&(this._videoSrc=p)}catch{a===this._playToken&&(this._videoError=!0)}}_recJump(e){if(!this._rec)return;let t=Math.min(Date.now()-6e3,(this._playhead??this._rec.segStart)+e*1e3);this._playRecording(this._rec.camera,t)}_recTogglePlay(){let e=this.renderRoot.querySelector("video.main-video");e&&(e.paused?e.play().catch(()=>{}):e.pause())}_recCycleRate(){let e=[1,2,4,8];this._rate=e[(e.indexOf(this._rate)+1)%e.length];let t=this.renderRoot.querySelector("video.main-video");t&&(t.playbackRate=this._rate)}_recScrub(e){if(!this._rec)return;let t=parseFloat(e.target.value)/1e3;this._playRecording(this._rec.camera,this._rec.segStart+t*(this._rec.segEnd-this._rec.segStart))}_onTimeUpdate(e){let t=e.target,s=this._clipBase+t.currentTime*1e3;(this._playhead==null||Math.abs(s-this._playhead)>400)&&(this._playhead=s,this._media==="recording"&&this._timeline()?.reveal(s))}_onEnded(){if(this._media==="recording"&&this._rec){let e=this._rec.segEnd;e<Date.now()-1e4?this._playRecording(this._rec.camera,e):this._goLive()}}_step(e){if(!this._event)return;let t=this._navList.length?this._navList:this._cameraEvents(this._camera),s=t.findIndex(r=>r.id===this._event.id),n=t[s+e];n&&this._playEvent(n,t)}_resetLimits(){this._galleryLimit=120,this._carouselLimit=60}_toggleFilter(e){this._resetLimits();let t=new Set(this._filters);t.has(e)?t.delete(e):t.add(e),this._filters=t}_onRangeChanged(e){this._tlTop=e.detail.top,this._tlSpan=e.detail.span,!(e.detail.span>72*Ke)&&this._api.ensureRange(e.detail.start,e.detail.end,this._laneCams()).then(t=>{t&&this._ver++})}_toggleFullscreen(){let e=document;if(e.fullscreenElement||e.webkitFullscreenElement){(e.exitFullscreen??e.webkitExitFullscreen)?.call(e);return}let t=this;t.requestFullscreen?t.requestFullscreen().catch(()=>{}):t.webkitRequestFullscreen?t.webkitRequestFullscreen():this.renderRoot.querySelector("video")?.webkitEnterFullscreen?.()}_downloadName(){let e=this._camName(this._camera).replace(/[^\w-]+/g,"_"),t=this._media==="clip"?this._event?.start:this._rec?.segStart,s=t?new Date(t).toISOString().slice(0,19).replace(/[:T]/g,"-"):"clip";return`${e}_${s}.mp4`}_laneCams(){return this._view==="overview"||this._allLanes?this._api.cameras:this._api.cameras.filter(t=>t.entity===this._camera)}_aspectNum(){let[e,t]=(this._config.aspect_ratio??"16:9").split(/[:/x]/).map(s=>parseFloat(s));return e&&t?e/t:16/9}_layout(){let e=this._width||900,t=this._showTimeline,s=e<760,n=this._config.timeline_width??Math.round(Math.min(460,Math.max(300,e*.27))),r=s||!t?e:e-n,l=this._config.thumbnail_size??200,a=this._config.show_carousel?Math.round(l*9/16)+14:0,c=this._fullscreen?window.innerHeight-48:_t(this._config.max_height,window.innerHeight*.8),p=this._config.height?_t(this._config.height,0):0,h=r/this._aspectNum()+a,_=this._fullscreen?c:p||Math.max(260,Math.min(h,c)),v=this._config.timeline_height??440;return{narrow:s,tlW:n,mainH:_,tlH:v,thumbW:l,showTl:t}}render(){if(!this._config)return m;if(this._error&&!this._ready)return d`<ha-card><div class="error"><ha-icon icon="mdi:alert-circle-outline"></ha-icon>${this._error}</div></ha-card>`;let e=this._layout(),t=e.narrow?`--main-h:${e.mainH}px;--side-h:${e.tlH}px`:`height:${e.mainH}px;--side-w:${e.tlW}px`;return d`
      <ha-card style="--thumb-w:${e.thumbW}px" class=${this._fullscreen?"fs":""}>
        ${this._renderMenu()}
        <div class="body ${e.narrow?"narrow":"wide"}" style=${t}>
          ${this._view==="gallery"?this._renderGallery():d`
                <div class="main">
                  <div class="media">${this._view==="overview"?this._renderGrid():this._renderMedia()}</div>
                  ${this._config.show_carousel?this._renderCarousel():m}
                </div>
                ${e.showTl?d`<div class="side">${this._renderTimeline()}</div>`:m}
              `}
        </div>
        ${this._error&&this._ready?d`<div class="warn">${this._error}</div>`:m}
        ${!this._ready&&!this._error?d`<div class="loading-bar"></div>`:m}
      </ha-card>
    `}_renderMenu(){let e=this._i18n,t=this._camIds,s=(this._media==="clip"||this._media==="recording")&&this._videoSrc&&this._view==="live",n=(r,l,a,c)=>d`<button class="mbtn ${a?"active":""}" title=${l} @click=${c}><ha-icon icon=${r}></ha-icon></button>`;return d`
      <div class="menu">
        <div class="cam-select">
          <button class="cam-btn" @click=${()=>this._camMenu=!this._camMenu} ?disabled=${t.length<2}>
            <i class="dot" style="background:${this._cam(this._camera)?.color??"#888"}"></i>
            <span>${this._config.title??(this._view==="overview"?e.overview:this._camName(this._camera))}</span>
            ${t.length>1?d`<ha-icon class="chev" icon="mdi:chevron-down"></ha-icon>`:m}
          </button>
          ${this._camMenu?d`<div class="cam-menu">
                ${t.map(r=>d`<button class=${r===this._camera?"active":""} @click=${()=>this._setCamera(r)}>
                    <i style="background:${this._cam(r)?.color??"#888"}"></i>${this._camName(r)}
                    ${this._ongoingFor(r)?d`<span class="ongo">●</span>`:m}
                  </button>`)}
              </div>`:m}
        </div>
        <div class="spacer"></div>
        ${t.length>1?n("mdi:view-grid-outline",e.overview,this._view==="overview",()=>{this._goLive(),this._view="overview"}):m}
        ${n("mdi:cctv",e.live,this._view==="live"&&this._media==="live",()=>{this._view="live",this._goLive()})}
        ${n("mdi:filmstrip-box-multiple",e.events,this._view==="gallery",()=>{this._view=this._view==="gallery"?"live":"gallery"})}
        ${n("mdi:timeline-clock-outline",e.toggle_timeline,this._showTimeline&&this._view!=="gallery",()=>{this._view==="gallery"?this._view="live":this._showTimeline=!this._showTimeline})}
        ${s?d`<a class="mbtn" title=${e.download} href=${this._videoSrc} download=${this._downloadName()} target="_blank" rel="noopener"
              ><ha-icon icon="mdi:download"></ha-icon
            ></a>`:m}
        ${n(this._fullscreen?"mdi:fullscreen-exit":"mdi:fullscreen",e.fullscreen,!1,()=>this._toggleFullscreen())}
      </div>
    `}_renderGrid(){let e=this._camIds,t=e.length,s=t<=1?1:t<=4?2:t<=9?3:4,n=Math.ceil(t/s);return d`<div class="grid-live" style="grid-template-columns:repeat(${s},1fr);grid-template-rows:repeat(${n},1fr)">
      ${e.map(r=>{let l=this._ongoingFor(r);return d`<div class="gtile ${l?"ongoing":""}" @click=${()=>this._setCamera(r)}>
          ${this._liveEl(r,!0)}
          <div class="glabel">
            <i style="background:${this._cam(r)?.color}"></i>${this._camName(r)}
            ${l?l.kinds.map(a=>d`<span class="kicon" style="--c:${I[a]}"><ha-icon icon=${O[a]}></ha-icon></span>`):m}
          </div>
        </div>`})}
    </div>`}_renderMedia(){let e=this._i18n,t=this._camIds;if(this._media==="live"){let a=t.indexOf(this._camera),c=this._ongoingFor(this._camera);return d`<div class="live">${this._liveEl(this._camera,!1)}</div>
        <div class="info m-live">
          <span class="live-badge"><i></i>LIVE</span>
          ${this._camName(this._camera)}
          ${c?c.kinds.map(p=>d`<span class="kchip ongoing" style="--c:${I[p]}"><ha-icon icon=${O[p]}></ha-icon>${e.kind[p]}</span>`):m}
        </div>
        ${t.length>1?d`<button class="nav prev" title=${e.previous} @click=${()=>this._setCamera(t[(a-1+t.length)%t.length])}>
                <ha-icon icon="mdi:chevron-left"></ha-icon></button
              ><button class="nav next" title=${e.next} @click=${()=>this._setCamera(t[(a+1)%t.length])}>
                <ha-icon icon="mdi:chevron-right"></ha-icon>
              </button>`:m}`}let s=this._event,n=this._navList,r=s?n.findIndex(a=>a.id===s.id):-1,l=this._media==="clip"?s?.start:this._rec?.segStart;return d`
      ${this._videoSrc&&!this._videoError?d`<video
            class="main-video"
            src=${this._videoSrc}
            autoplay
            muted
            playsinline
            ?controls=${this._media==="clip"}
            @timeupdate=${this._onTimeUpdate}
            @ended=${this._onEnded}
            @play=${()=>this._recPaused=!1}
            @pause=${()=>this._recPaused=!0}
            @loadedmetadata=${a=>{this._media==="recording"&&(a.target.playbackRate=this._rate)}}
            @click=${()=>this._media==="recording"&&this._recTogglePlay()}
            @error=${()=>this._videoError=!0}
          ></video>`:this._videoError?d`<div class="msg"><ha-icon icon="mdi:video-off-outline"></ha-icon>${e.no_recording}</div>`:d`<div class="spinner"></div>
              ${this._dlProgress!=null&&this._dlProgress>0?d`<div class="dl"><div style="width:${Math.round(this._dlProgress*100)}%"></div></div>`:m}`}
      ${this._media==="recording"&&this._rec?this._renderRecControls():m}
      ${this._media==="clip"&&s?d`
            ${r>0?d`<button class="nav prev" title=${e.previous} @click=${()=>this._step(-1)}><ha-icon icon="mdi:chevron-left"></ha-icon></button>`:m}
            ${r>=0&&r<n.length-1?d`<button class="nav next" title=${e.next} @click=${()=>this._step(1)}><ha-icon icon="mdi:chevron-right"></ha-icon></button>`:m}
          `:m}
      <div class="info m-${this._media}">
        <span class="dot" style="background:${this._cam(this._camera)?.color}"></span>
        ${this._camName(this._camera)}
        ${l?d` · ${this._dayLabel(l)} ${this._time(this._playhead??l,!0)}`:m}
        ${this._media==="clip"&&s?d`${s.kinds.filter(a=>a!=="motion"||s.kinds.length===1).map(a=>d`<span class="kchip" style="--c:${I[a]}"><ha-icon icon=${O[a]}></ha-icon>${e.kind[a]}</span>`)}
              ${s.detail&&(s.kinds.includes("vehicle")||s.kinds.includes("audio"))?d`<span class="detail">${s.detail}</span>`:m}`:d`<span class="kchip rec"><ha-icon icon="mdi:record-rec"></ha-icon>${e.recording}</span>`}
      </div>
      <button class="back-live" title=${e.live} @click=${()=>this._goLive()}><span class="live-badge"><i></i>LIVE</span></button>
    `}_renderRecControls(){let e=this._i18n,t=this._rec,s=t.segEnd-t.segStart,n=this._playhead!=null?Math.min(1,Math.max(0,(this._playhead-t.segStart)/s)):0;return d`
      <div class="rec-controls">
        <button title=${this._recPaused?"Play":"Pause"} @click=${this._recTogglePlay}>
          <ha-icon icon=${this._recPaused?"mdi:play":"mdi:pause"}></ha-icon>
        </button>
        <button title="-30s" @click=${()=>this._recJump(-30)}><ha-icon icon="mdi:rewind-30"></ha-icon></button>
        <button title="+30s" @click=${()=>this._recJump(30)}><ha-icon icon="mdi:fast-forward-30"></ha-icon></button>
        <span class="rc-time">${this._time(t.segStart)}</span>
        <input type="range" min="0" max="1000" .value=${String(Math.round(n*1e3))} @change=${this._recScrub} aria-label=${e.recording} />
        <span class="rc-time">${this._time(t.segEnd)}</span>
        <button class="rate" title="Speed" @click=${this._recCycleRate}>${this._rate}×</button>
      </div>
    `}_renderCarousel(){let e=this._i18n,t=this._view==="overview"?"all":this._camera,s=t==="all"?void 0:this._cam(t),n=this._cameraEvents(t);return d`
      <div
        class="carousel"
        @wheel=${r=>{let l=r.currentTarget;Math.abs(r.deltaY)>Math.abs(r.deltaX)&&(l.scrollLeft+=r.deltaY,r.preventDefault())}}
      >
        ${this._ready&&s&&!s.protectId?d`<div class="empty">${e.not_mapped}</div>`:m}
        ${n.slice(0,this._carouselLimit).map(r=>this._renderTile(r,n,!0,t==="all"))}
        ${this._ready&&!n.length&&!this._loadingOlder?d`<div class="empty">${e.no_events}</div>`:m}
        ${!this._endReached||n.length>this._carouselLimit?d`<div class="sentinel h" data-sentinel="carousel">${this._loadingOlder?d`<div class="spinner small"></div>`:m}</div>`:m}
      </div>
    `}_renderTile(e,t,s,n=!1){let r=this._event?.id===e.id,l=e.kinds.filter(a=>a!=="motion"||e.kinds.length===1);return d`
      <div class="tile ${r?"sel":""} ${s?"compact":""} ${e.ongoing?"ongoing":""}" data-id=${e.id} @click=${()=>this._playEvent(e,t)}>
        <upc-thumb .path=${e.thumb}></upc-thumb>
        <div class="tile-top">
          ${e.ongoing?d`<span class="ongo-badge"><i></i>${this._i18n.ongoing}</span>`:m}
          <span class="kinds">
            ${l.map(a=>d`<span class="kicon" style="--c:${I[a]}" title=${this._i18n.kind[a]}><ha-icon icon=${O[a]}></ha-icon></span>`)}
          </span>
        </div>
        <div class="tile-bottom">
          <span class="time">${this._time(e.start,!s)}</span>
          ${n?d`<span class="cam"><i style="background:${this._cam(e.camera)?.color}"></i>${this._camName(e.camera)}</span>`:m}
          <span class="dur">${be(e.end-e.start)}</span>
        </div>
      </div>
    `}_renderFilters(){let e=this._i18n,t=new Set;for(let r of this._api.allEvents())r.kinds.forEach(l=>t.add(l));let s=pt.filter(r=>t.has(r)||this._filters.has(r)),n=this._camIds;return d`
      <div class="filters">
        ${n.length>1?d`<div class="chips">
              <button class="chip ${this._galleryCam==="all"?"on":""}" @click=${()=>{this._galleryCam="all",this._resetLimits()}}>
                <ha-icon icon="mdi:cctv"></ha-icon>${e.all_cameras}
              </button>
              ${n.map(r=>d`<button class="chip ${this._galleryCam===r?"on":""}" @click=${()=>{this._galleryCam=r,this._resetLimits()}}>
                  <i style="background:${this._cam(r)?.color}"></i>${this._camName(r)}
                </button>`)}
            </div>`:m}
        <div class="chips">
          ${s.map(r=>d`<button class="chip kind ${this._filters.has(r)?"on":""}" style="--c:${I[r]}" @click=${()=>this._toggleFilter(r)}>
              <ha-icon icon=${O[r]}></ha-icon>${e.kind[r]}
            </button>`)}
        </div>
      </div>
    `}_renderGallery(){let e=this._i18n,t=this._cameraEvents(this._galleryCam),s=new Map;for(let a of t){let c=y(R(a.start,this._api.tz));s.set(c,(s.get(c)??0)+1)}let n=[],r="";for(let a of t.slice(0,this._galleryLimit)){let c=y(R(a.start,this._api.tz));c!==r&&(n.push({label:this._dayLabel(a.start),total:s.get(c)??0,items:[]}),r=c),n[n.length-1].items.push(a)}let l=this._galleryCam==="all"&&this._camIds.length>1;return d`
      <div class="gallery">
        ${this._renderFilters()}
        ${this._api.limitHit?d`<div class="warn small"><ha-icon icon="mdi:information-outline"></ha-icon>${e.limit_hint}</div>`:m}
        ${n.map(a=>d`
            <div class="day-head">${a.label}<span>${a.total}</span></div>
            <div class="ggrid">${a.items.map(c=>this._renderTile(c,t,!1,l))}</div>
          `)}
        ${this._ready&&!t.length&&!this._loadingOlder?d`<div class="empty big">${e.no_events}</div>`:m}
        ${this._endReached&&t.length<=this._galleryLimit?d`<div class="end">${e.end_reached}</div>`:d`<div class="sentinel" data-sentinel="gallery">
              ${this._loadingOlder||!this._ready?d`<div class="spinner small"></div>`:d`<button class="more" @click=${()=>this._loadOlder()}>${e.load_more}</button>`}
            </div>`}
      </div>
    `}_renderTimeline(){let t=this._laneCams().map(r=>({id:r.entity,name:r.name,color:r.color}));t.length||t.push({id:this._camera,name:this._camName(this._camera),color:"#888"});let s=new Set(t.map(r=>r.id)),n=this._api.sortedEvents(r=>s.has(r.camera)&&this._passesFilter(r));return d`
      <upc-timeline
        .rows=${t}
        .events=${n}
        .top=${this._tlTop}
        .span=${this._tlSpan}
        .now=${this._now}
        .playhead=${this._playhead}
        .selected=${this._event?.id??null}
        .tz=${this._hass?.locale?.time_zone==="server"?this._hass.config.time_zone:void 0}
        .i18n=${this._i18n}
        .previewFn=${this._previewFn}
        .laneToggle=${this._view!=="overview"&&this._camIds.length>1}
        .allLanes=${this._allLanes}
        @range-changed=${this._onRangeChanged}
        @toggle-lanes=${()=>this._allLanes=!this._allLanes}
        @event-click=${r=>this._playEvent(r.detail.event,n)}
        @seek=${r=>this._playRecording(r.detail.camera,r.detail.time)}
      ></upc-timeline>
    `}};he.properties={_config:{state:!0},_media:{state:!0},_view:{state:!0},_camera:{state:!0},_event:{state:!0},_rec:{state:!0},_videoSrc:{state:!0},_videoError:{state:!0},_playhead:{state:!0},_filters:{state:!0},_galleryCam:{state:!0},_ready:{state:!0},_error:{state:!0},_ver:{state:!0},_camMenu:{state:!0},_loadingOlder:{state:!0},_endReached:{state:!0},_width:{state:!0},_dlProgress:{state:!0},_recPaused:{state:!0},_rate:{state:!0},_showTimeline:{state:!0},_allLanes:{state:!0},_galleryLimit:{state:!0},_carouselLimit:{state:!0},_fullscreen:{state:!0}},he.styles=mt;customElements.get("unifi-protect-card")||customElements.define("unifi-protect-card",he);window.customCards=window.customCards||[];window.customCards.push({type:"unifi-protect-card",name:"UniFi Protect Card",description:"Browse UniFi Protect events, recordings and timeline (Frigate-card style).",preview:!1});export{he as UnifiProtectCard};
/*! Bundled license information:

@lit/reactive-element/css-tag.js:
  (**
   * @license
   * Copyright 2019 Google LLC
   * SPDX-License-Identifier: BSD-3-Clause
   *)

@lit/reactive-element/reactive-element.js:
lit-html/lit-html.js:
lit-element/lit-element.js:
  (**
   * @license
   * Copyright 2017 Google LLC
   * SPDX-License-Identifier: BSD-3-Clause
   *)

lit-html/is-server.js:
  (**
   * @license
   * Copyright 2022 Google LLC
   * SPDX-License-Identifier: BSD-3-Clause
   *)
*/
