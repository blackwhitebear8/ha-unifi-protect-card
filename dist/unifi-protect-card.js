var at=globalThis,ot=at.ShadowRoot&&(at.ShadyCSS===void 0||at.ShadyCSS.nativeShadow)&&"adoptedStyleSheets"in Document.prototype&&"replace"in CSSStyleSheet.prototype,ut=Symbol(),Ot=new WeakMap,H=class{constructor(i,t,e){if(this._$cssResult$=!0,e!==ut)throw Error("CSSResult is not constructable. Use `unsafeCSS` or `css` instead.");this.cssText=i,this.t=t}get styleSheet(){let i=this.o,t=this.t;if(ot&&i===void 0){let e=t!==void 0&&t.length===1;e&&(i=Ot.get(t)),i===void 0&&((this.o=i=new CSSStyleSheet).replaceSync(this.cssText),e&&Ot.set(t,i))}return i}toString(){return this.cssText}},Lt=a=>new H(typeof a=="string"?a:a+"",void 0,ut),x=(a,...i)=>{let t=a.length===1?a[0]:i.reduce((e,s,n)=>e+(r=>{if(r._$cssResult$===!0)return r.cssText;if(typeof r=="number")return r;throw Error("Value passed to 'css' function must be a 'css' function result: "+r+". Use 'unsafeCSS' to pass non-literal values, but take care to ensure page security.")})(s)+a[n+1],a[0]);return new H(t,a,ut)},Ut=(a,i)=>{if(ot)a.adoptedStyleSheets=i.map(t=>t instanceof CSSStyleSheet?t:t.styleSheet);else for(let t of i){let e=document.createElement("style"),s=at.litNonce;s!==void 0&&e.setAttribute("nonce",s),e.textContent=t.cssText,a.appendChild(e)}},_t=ot?a=>a:a=>a instanceof CSSStyleSheet?(i=>{let t="";for(let e of i.cssRules)t+=e.cssText;return Lt(t)})(a):a;var{is:ce,defineProperty:de,getOwnPropertyDescriptor:he,getOwnPropertyNames:pe,getOwnPropertySymbols:me,getPrototypeOf:ue}=Object,lt=globalThis,Nt=lt.trustedTypes,_e=Nt?Nt.emptyScript:"",fe=lt.reactiveElementPolyfillSupport,F=(a,i)=>a,ft={toAttribute(a,i){switch(i){case Boolean:a=a?_e:null;break;case Object:case Array:a=a==null?a:JSON.stringify(a)}return a},fromAttribute(a,i){let t=a;switch(i){case Boolean:t=a!==null;break;case Number:t=a===null?null:Number(a);break;case Object:case Array:try{t=JSON.parse(a)}catch{t=null}}return t}},Ft=(a,i)=>!ce(a,i),Ht={attribute:!0,type:String,converter:ft,reflect:!1,useDefault:!1,hasChanged:Ft};Symbol.metadata??=Symbol("metadata"),lt.litPropertyMetadata??=new WeakMap;var $=class extends HTMLElement{static addInitializer(i){this._$Ei(),(this.l??=[]).push(i)}static get observedAttributes(){return this.finalize(),this._$Eh&&[...this._$Eh.keys()]}static createProperty(i,t=Ht){if(t.state&&(t.attribute=!1),this._$Ei(),this.prototype.hasOwnProperty(i)&&((t=Object.create(t)).wrapped=!0),this.elementProperties.set(i,t),!t.noAccessor){let e=Symbol(),s=this.getPropertyDescriptor(i,e,t);s!==void 0&&de(this.prototype,i,s)}}static getPropertyDescriptor(i,t,e){let{get:s,set:n}=he(this.prototype,i)??{get(){return this[t]},set(r){this[t]=r}};return{get:s,set(r){let l=s?.call(this);n?.call(this,r),this.requestUpdate(i,l,e)},configurable:!0,enumerable:!0}}static getPropertyOptions(i){return this.elementProperties.get(i)??Ht}static _$Ei(){if(this.hasOwnProperty(F("elementProperties")))return;let i=ue(this);i.finalize(),i.l!==void 0&&(this.l=[...i.l]),this.elementProperties=new Map(i.elementProperties)}static finalize(){if(this.hasOwnProperty(F("finalized")))return;if(this.finalized=!0,this._$Ei(),this.hasOwnProperty(F("properties"))){let t=this.properties,e=[...pe(t),...me(t)];for(let s of e)this.createProperty(s,t[s])}let i=this[Symbol.metadata];if(i!==null){let t=litPropertyMetadata.get(i);if(t!==void 0)for(let[e,s]of t)this.elementProperties.set(e,s)}this._$Eh=new Map;for(let[t,e]of this.elementProperties){let s=this._$Eu(t,e);s!==void 0&&this._$Eh.set(s,t)}this.elementStyles=this.finalizeStyles(this.styles)}static finalizeStyles(i){let t=[];if(Array.isArray(i)){let e=new Set(i.flat(1/0).reverse());for(let s of e)t.unshift(_t(s))}else i!==void 0&&t.push(_t(i));return t}static _$Eu(i,t){let e=t.attribute;return e===!1?void 0:typeof e=="string"?e:typeof i=="string"?i.toLowerCase():void 0}constructor(){super(),this._$Ep=void 0,this.isUpdatePending=!1,this.hasUpdated=!1,this._$Em=null,this._$Ev()}_$Ev(){this._$ES=new Promise(i=>this.enableUpdating=i),this._$AL=new Map,this._$E_(),this.requestUpdate(),this.constructor.l?.forEach(i=>i(this))}addController(i){(this._$EO??=new Set).add(i),this.renderRoot!==void 0&&this.isConnected&&i.hostConnected?.()}removeController(i){this._$EO?.delete(i)}_$E_(){let i=new Map,t=this.constructor.elementProperties;for(let e of t.keys())this.hasOwnProperty(e)&&(i.set(e,this[e]),delete this[e]);i.size>0&&(this._$Ep=i)}createRenderRoot(){let i=this.shadowRoot??this.attachShadow(this.constructor.shadowRootOptions);return Ut(i,this.constructor.elementStyles),i}connectedCallback(){this.renderRoot??=this.createRenderRoot(),this.enableUpdating(!0),this._$EO?.forEach(i=>i.hostConnected?.())}enableUpdating(i){}disconnectedCallback(){this._$EO?.forEach(i=>i.hostDisconnected?.())}attributeChangedCallback(i,t,e){this._$AK(i,e)}_$ET(i,t){let e=this.constructor.elementProperties.get(i),s=this.constructor._$Eu(i,e);if(s!==void 0&&e.reflect===!0){let n=(e.converter?.toAttribute!==void 0?e.converter:ft).toAttribute(t,e.type);this._$Em=i,n==null?this.removeAttribute(s):this.setAttribute(s,n),this._$Em=null}}_$AK(i,t){let e=this.constructor,s=e._$Eh.get(i);if(s!==void 0&&this._$Em!==s){let n=e.getPropertyOptions(s),r=typeof n.converter=="function"?{fromAttribute:n.converter}:n.converter?.fromAttribute!==void 0?n.converter:ft;this._$Em=s;let l=r.fromAttribute(t,n.type);this[s]=l??this._$Ej?.get(s)??l,this._$Em=null}}requestUpdate(i,t,e,s=!1,n){if(i!==void 0){let r=this.constructor;if(s===!1&&(n=this[i]),e??=r.getPropertyOptions(i),!((e.hasChanged??Ft)(n,t)||e.useDefault&&e.reflect&&n===this._$Ej?.get(i)&&!this.hasAttribute(r._$Eu(i,e))))return;this.C(i,t,e)}this.isUpdatePending===!1&&(this._$ES=this._$EP())}C(i,t,{useDefault:e,reflect:s,wrapped:n},r){e&&!(this._$Ej??=new Map).has(i)&&(this._$Ej.set(i,r??t??this[i]),n!==!0||r!==void 0)||(this._$AL.has(i)||(this.hasUpdated||e||(t=void 0),this._$AL.set(i,t)),s===!0&&this._$Em!==i&&(this._$Eq??=new Set).add(i))}async _$EP(){this.isUpdatePending=!0;try{await this._$ES}catch(t){Promise.reject(t)}let i=this.scheduleUpdate();return i!=null&&await i,!this.isUpdatePending}scheduleUpdate(){return this.performUpdate()}performUpdate(){if(!this.isUpdatePending)return;if(!this.hasUpdated){if(this.renderRoot??=this.createRenderRoot(),this._$Ep){for(let[s,n]of this._$Ep)this[s]=n;this._$Ep=void 0}let e=this.constructor.elementProperties;if(e.size>0)for(let[s,n]of e){let{wrapped:r}=n,l=this[s];r!==!0||this._$AL.has(s)||l===void 0||this.C(s,void 0,n,l)}}let i=!1,t=this._$AL;try{i=this.shouldUpdate(t),i?(this.willUpdate(t),this._$EO?.forEach(e=>e.hostUpdate?.()),this.update(t)):this._$EM()}catch(e){throw i=!1,this._$EM(),e}i&&this._$AE(t)}willUpdate(i){}_$AE(i){this._$EO?.forEach(t=>t.hostUpdated?.()),this.hasUpdated||(this.hasUpdated=!0,this.firstUpdated(i)),this.updated(i)}_$EM(){this._$AL=new Map,this.isUpdatePending=!1}get updateComplete(){return this.getUpdateComplete()}getUpdateComplete(){return this._$ES}shouldUpdate(i){return!0}update(i){this._$Eq&&=this._$Eq.forEach(t=>this._$ET(t,this[t])),this._$EM()}updated(i){}firstUpdated(i){}};$.elementStyles=[],$.shadowRootOptions={mode:"open"},$[F("elementProperties")]=new Map,$[F("finalized")]=new Map,fe?.({ReactiveElement:$}),(lt.reactiveElementVersions??=[]).push("2.1.2");var wt=globalThis,Kt=a=>a,ct=wt.trustedTypes,jt=ct?ct.createPolicy("lit-html",{createHTML:a=>a}):void 0,Gt="$lit$",w=`lit$${Math.random().toFixed(9).slice(2)}$`,Yt="?"+w,ge=`<${Yt}>`,T=document,j=()=>T.createComment(""),B=a=>a===null||typeof a!="object"&&typeof a!="function",Et=Array.isArray,ve=a=>Et(a)||typeof a?.[Symbol.iterator]=="function",gt=`[ 	
\f\r]`,K=/<(?:(!--|\/[^a-zA-Z])|(\/?[a-zA-Z][^>\s]*)|(\/?$))/g,Bt=/-->/g,Vt=/>/g,A=RegExp(`>|${gt}(?:([^\\s"'>=/]+)(${gt}*=${gt}*(?:[^ 	
\f\r"'\`<>=]|("|')|))|$)`,"g"),qt=/'/g,Wt=/"/g,Xt=/^(?:script|style|textarea|title)$/i,kt=a=>(i,...t)=>({_$litType$:a,strings:i,values:t}),d=kt(1),Fe=kt(2),Ke=kt(3),M=Symbol.for("lit-noChange"),m=Symbol.for("lit-nothing"),Zt=new WeakMap,P=T.createTreeWalker(T,129);function Jt(a,i){if(!Et(a)||!a.hasOwnProperty("raw"))throw Error("invalid template strings array");return jt!==void 0?jt.createHTML(i):i}var ye=(a,i)=>{let t=a.length-1,e=[],s,n=i===2?"<svg>":i===3?"<math>":"",r=K;for(let l=0;l<t;l++){let o=a[l],p,c,h=-1,u=0;for(;u<o.length&&(r.lastIndex=u,c=r.exec(o),c!==null);)u=r.lastIndex,r===K?c[1]==="!--"?r=Bt:c[1]!==void 0?r=Vt:c[2]!==void 0?(Xt.test(c[2])&&(s=RegExp("</"+c[2],"g")),r=A):c[3]!==void 0&&(r=A):r===A?c[0]===">"?(r=s??K,h=-1):c[1]===void 0?h=-2:(h=r.lastIndex-c[2].length,p=c[1],r=c[3]===void 0?A:c[3]==='"'?Wt:qt):r===Wt||r===qt?r=A:r===Bt||r===Vt?r=K:(r=A,s=void 0);let _=r===A&&a[l+1].startsWith("/>")?" ":"";n+=r===K?o+ge:h>=0?(e.push(p),o.slice(0,h)+Gt+o.slice(h)+w+_):o+w+(h===-2?l:_)}return[Jt(a,n+(a[t]||"<?>")+(i===2?"</svg>":i===3?"</math>":"")),e]},V=class a{constructor({strings:i,_$litType$:t},e){let s;this.parts=[];let n=0,r=0,l=i.length-1,o=this.parts,[p,c]=ye(i,t);if(this.el=a.createElement(p,e),P.currentNode=this.el.content,t===2||t===3){let h=this.el.content.firstChild;h.replaceWith(...h.childNodes)}for(;(s=P.nextNode())!==null&&o.length<l;){if(s.nodeType===1){if(s.hasAttributes())for(let h of s.getAttributeNames())if(h.endsWith(Gt)){let u=c[r++],_=s.getAttribute(h).split(w),f=/([.?@])?(.*)/.exec(u);o.push({type:1,index:n,name:f[2],strings:_,ctor:f[1]==="."?yt:f[1]==="?"?bt:f[1]==="@"?xt:z}),s.removeAttribute(h)}else h.startsWith(w)&&(o.push({type:6,index:n}),s.removeAttribute(h));if(Xt.test(s.tagName)){let h=s.textContent.split(w),u=h.length-1;if(u>0){s.textContent=ct?ct.emptyScript:"";for(let _=0;_<u;_++)s.append(h[_],j()),P.nextNode(),o.push({type:2,index:++n});s.append(h[u],j())}}}else if(s.nodeType===8)if(s.data===Yt)o.push({type:2,index:n});else{let h=-1;for(;(h=s.data.indexOf(w,h+1))!==-1;)o.push({type:7,index:n}),h+=w.length-1}n++}}static createElement(i,t){let e=T.createElement("template");return e.innerHTML=i,e}};function D(a,i,t=a,e){if(i===M)return i;let s=e!==void 0?t._$Co?.[e]:t._$Cl,n=B(i)?void 0:i._$litDirective$;return s?.constructor!==n&&(s?._$AO?.(!1),n===void 0?s=void 0:(s=new n(a),s._$AT(a,t,e)),e!==void 0?(t._$Co??=[])[e]=s:t._$Cl=s),s!==void 0&&(i=D(a,s._$AS(a,i.values),s,e)),i}var vt=class{constructor(i,t){this._$AV=[],this._$AN=void 0,this._$AD=i,this._$AM=t}get parentNode(){return this._$AM.parentNode}get _$AU(){return this._$AM._$AU}u(i){let{el:{content:t},parts:e}=this._$AD,s=(i?.creationScope??T).importNode(t,!0);P.currentNode=s;let n=P.nextNode(),r=0,l=0,o=e[0];for(;o!==void 0;){if(r===o.index){let p;o.type===2?p=new q(n,n.nextSibling,this,i):o.type===1?p=new o.ctor(n,o.name,o.strings,this,i):o.type===6&&(p=new $t(n,this,i)),this._$AV.push(p),o=e[++l]}r!==o?.index&&(n=P.nextNode(),r++)}return P.currentNode=T,s}p(i){let t=0;for(let e of this._$AV)e!==void 0&&(e.strings!==void 0?(e._$AI(i,e,t),t+=e.strings.length-2):e._$AI(i[t])),t++}},q=class a{get _$AU(){return this._$AM?._$AU??this._$Cv}constructor(i,t,e,s){this.type=2,this._$AH=m,this._$AN=void 0,this._$AA=i,this._$AB=t,this._$AM=e,this.options=s,this._$Cv=s?.isConnected??!0}get parentNode(){let i=this._$AA.parentNode,t=this._$AM;return t!==void 0&&i?.nodeType===11&&(i=t.parentNode),i}get startNode(){return this._$AA}get endNode(){return this._$AB}_$AI(i,t=this){i=D(this,i,t),B(i)?i===m||i==null||i===""?(this._$AH!==m&&this._$AR(),this._$AH=m):i!==this._$AH&&i!==M&&this._(i):i._$litType$!==void 0?this.$(i):i.nodeType!==void 0?this.T(i):ve(i)?this.k(i):this._(i)}O(i){return this._$AA.parentNode.insertBefore(i,this._$AB)}T(i){this._$AH!==i&&(this._$AR(),this._$AH=this.O(i))}_(i){this._$AH!==m&&B(this._$AH)?this._$AA.nextSibling.data=i:this.T(T.createTextNode(i)),this._$AH=i}$(i){let{values:t,_$litType$:e}=i,s=typeof e=="number"?this._$AC(i):(e.el===void 0&&(e.el=V.createElement(Jt(e.h,e.h[0]),this.options)),e);if(this._$AH?._$AD===s)this._$AH.p(t);else{let n=new vt(s,this),r=n.u(this.options);n.p(t),this.T(r),this._$AH=n}}_$AC(i){let t=Zt.get(i.strings);return t===void 0&&Zt.set(i.strings,t=new V(i)),t}k(i){Et(this._$AH)||(this._$AH=[],this._$AR());let t=this._$AH,e,s=0;for(let n of i)s===t.length?t.push(e=new a(this.O(j()),this.O(j()),this,this.options)):e=t[s],e._$AI(n),s++;s<t.length&&(this._$AR(e&&e._$AB.nextSibling,s),t.length=s)}_$AR(i=this._$AA.nextSibling,t){for(this._$AP?.(!1,!0,t);i!==this._$AB;){let e=Kt(i).nextSibling;Kt(i).remove(),i=e}}setConnected(i){this._$AM===void 0&&(this._$Cv=i,this._$AP?.(i))}},z=class{get tagName(){return this.element.tagName}get _$AU(){return this._$AM._$AU}constructor(i,t,e,s,n){this.type=1,this._$AH=m,this._$AN=void 0,this.element=i,this.name=t,this._$AM=s,this.options=n,e.length>2||e[0]!==""||e[1]!==""?(this._$AH=Array(e.length-1).fill(new String),this.strings=e):this._$AH=m}_$AI(i,t=this,e,s){let n=this.strings,r=!1;if(n===void 0)i=D(this,i,t,0),r=!B(i)||i!==this._$AH&&i!==M,r&&(this._$AH=i);else{let l=i,o,p;for(i=n[0],o=0;o<n.length-1;o++)p=D(this,l[e+o],t,o),p===M&&(p=this._$AH[o]),r||=!B(p)||p!==this._$AH[o],p===m?i=m:i!==m&&(i+=(p??"")+n[o+1]),this._$AH[o]=p}r&&!s&&this.j(i)}j(i){i===m?this.element.removeAttribute(this.name):this.element.setAttribute(this.name,i??"")}},yt=class extends z{constructor(){super(...arguments),this.type=3}j(i){this.element[this.name]=i===m?void 0:i}},bt=class extends z{constructor(){super(...arguments),this.type=4}j(i){this.element.toggleAttribute(this.name,!!i&&i!==m)}},xt=class extends z{constructor(i,t,e,s,n){super(i,t,e,s,n),this.type=5}_$AI(i,t=this){if((i=D(this,i,t,0)??m)===M)return;let e=this._$AH,s=i===m&&e!==m||i.capture!==e.capture||i.once!==e.once||i.passive!==e.passive,n=i!==m&&(e===m||s);s&&this.element.removeEventListener(this.name,this,e),n&&this.element.addEventListener(this.name,this,i),this._$AH=i}handleEvent(i){typeof this._$AH=="function"?this._$AH.call(this.options?.host??this.element,i):this._$AH.handleEvent(i)}},$t=class{constructor(i,t,e){this.element=i,this.type=6,this._$AN=void 0,this._$AM=t,this.options=e}get _$AU(){return this._$AM._$AU}_$AI(i){D(this,i)}};var be=wt.litHtmlPolyfillSupport;be?.(V,q),(wt.litHtmlVersions??=[]).push("3.3.3");var Qt=(a,i,t)=>{let e=t?.renderBefore??i,s=e._$litPart$;if(s===void 0){let n=t?.renderBefore??null;e._$litPart$=s=new q(i.insertBefore(j(),n),n,void 0,t??{})}return s._$AI(a),s};var St=globalThis,g=class extends ${constructor(){super(...arguments),this.renderOptions={host:this},this._$Do=void 0}createRenderRoot(){let i=super.createRenderRoot();return this.renderOptions.renderBefore??=i.firstChild,i}update(i){let t=this.render();this.hasUpdated||(this.renderOptions.isConnected=this.isConnected),super.update(i),this._$Do=Qt(t,this.renderRoot,this.renderOptions)}connectedCallback(){super.connectedCallback(),this._$Do?.setConnected(!0)}disconnectedCallback(){super.disconnectedCallback(),this._$Do?.setConnected(!1)}render(){return M}};g._$litElement$=!0,g.finalized=!0,St.litElementHydrateSupport?.({LitElement:g});var xe=St.litElementPolyfillSupport;xe?.({LitElement:g});(St.litElementVersions??=[]).push("4.2.2");var te=new Map;function $e(a){let i=te.get(a);return i||(i=new Intl.DateTimeFormat("en-US",{timeZone:a,hourCycle:"h23",year:"numeric",month:"numeric",day:"numeric",hour:"numeric",minute:"numeric",second:"numeric"}),te.set(a,i)),i}function dt(a,i){let t={};for(let e of $e(i).formatToParts(new Date(a)))e.type!=="literal"&&(t[e.type]=parseInt(e.value,10));return{y:t.year,m:t.month,d:t.day,h:t.hour===24?0:t.hour,mi:t.minute,s:t.second}}function W(a,i){let t=dt(a,i);return Date.UTC(t.y,t.m-1,t.d,t.h,t.mi,t.s)-Math.floor(a/1e3)*1e3}function Ct(a,i,t,e,s,n,r){let l=Date.UTC(a,i-1,t,e,s,n),o=l-W(l,r);return o=l-W(o,r),o}function E(a,i){let t=dt(a,i);return{y:t.y,m:t.m,d:t.d}}function y(a){return`${a.y}-${String(a.m).padStart(2,"0")}-${String(a.d).padStart(2,"0")}`}function At(a,i){return Ct(a.y,a.m,a.d,0,0,0,i)}function R(a,i){let t=new Date(Date.UTC(a.y,a.m-1,a.d+i));return{y:t.getUTCFullYear(),m:t.getUTCMonth()+1,d:t.getUTCDate()}}function Pt(a,i){return At(R(a,1),i)}function ht(a){return new Date(Math.floor(a/1e3)*1e3).toISOString().replace(/\.\d{3}Z$/,"Z")}function ee(a){let i=Math.max(0,Math.round(a/1e3)),t=Math.floor(i/3600),e=Math.floor(i%3600/60),s=i%60;return t?`${t}:${String(e).padStart(2,"0")}:${String(s).padStart(2,"0")}`:`${e}:${String(s).padStart(2,"0")}`}var pt="media-source://unifiprotect",O=864e5,ie=["#4f8ff7","#f5a623","#43b581","#b06ee8","#f45b69","#13c2c2","#e07b39","#7a8cff"],we=["ring","person","vehicle","plate","animal","package","face","audio","motion"],Ee={person:"person",vehicle:"vehicle",animal:"animal",package:"package",face:"face","license plate":"plate"},Z=class extends Error{};function Mt(a){return a.startsWith(pt)?a.slice(pt.length).replace(/^\//,""):a}function Tt(a){return(a??"").toLowerCase().replace(/[^a-z0-9]/g,"")}var ke=/(\d{1,2})[:.](\d{2})[:.](\d{2})(?:\s*([AaPp])\.?\s?[Mm]\.?)?\s+((?:\d+[hms]\s*)+)\s*(Ring Event|Motion Event|Object Detection|Audio Detection)(?:\s*-\s*(.*))?\s*$/;function Se(a){let i=0;for(let t of a.matchAll(/(\d+)([hms])/g)){let e=parseInt(t[1],10);i+=t[2]==="h"?e*36e5:t[2]==="m"?e*6e4:e*1e3}return i}function Ce(a){if(!/^[0-9a-f]{24}$/i.test(a))return;let i=parseInt(a.slice(0,8),16)*1e3;if(!(i<142e10||i>Date.now()+O))return i}function Ae(a,i){let t=new Set;if(a==="Ring Event")t.add("ring");else if(a==="Motion Event")t.add("motion");else if(a==="Audio Detection")t.add("audio");else if(a==="Object Detection"){for(let s of i.split(",")){let n=s.trim();if(!n)continue;let r=Ee[n.toLowerCase()];r?t.add(r):(t.add("vehicle"),n.includes(":")&&t.add("plate"))}t.size||t.add("motion")}t.size||t.add("motion");let e=we.filter(s=>t.has(s));return{kinds:e,primary:e[0]}}function Pe(a,i,t,e,s=Date.now()){let r=Mt(a.media_content_id).split(":");if(r.length!==3||r[1]!=="event")return;let[l,,o]=r,p=ke.exec(a.title??""),c=Ce(o),h,u=0,_="Motion Event",f="";if(p){let v=parseInt(p[1],10),N=parseInt(p[2],10),st=parseInt(p[3],10),It=p[4]?.toLowerCase();It==="p"&&v<12&&(v+=12),It==="a"&&v===12&&(v=0),u=Se(p[5]),_=p[6],f=(p[7]??"").trim();let nt=t;c!==void 0&&(nt=E(c,e)),h=Ct(nt.y,nt.m,nt.d,v,N,st,e);let Dt=c??At(t,e)+O/2,le=[h-O,h,h+O];if(c!==void 0)h=le.reduce((rt,zt)=>Math.abs(zt-Dt)<Math.abs(rt-Dt)?zt:rt);else{let rt=Pt(t,e);h>=rt&&(h-=O),h>s+6e4&&(h-=O)}}else if(c!==void 0)h=c;else return;let{kinds:b,primary:I}=Ae(_,f);return{id:o,nvrId:l,camera:i,start:h,end:h+Math.max(u,1e3),kinds:b,primary:I,detail:f,thumb:a.thumbnail}}var G=class{constructor(){this.cameras=[];this.events=new Map;this.settled=new Set;this.inflight=new Map;this.truncatedDays=new Set;this.signCache=new Map;this.signInflight=new Map}get tz(){return this.hass.config.time_zone}async browse(i){return this.hass.callWS({type:"media_source/browse_media",media_content_id:i})}async discover(i){let t;try{t=await this.browse(pt)}catch(o){throw new Z(`UniFi Protect media source not available (${o?.message??o}). Is the UniFi Protect integration set up with a local user (not API-key only)?`)}let e=o=>/^[^:]+:browse$/.test(Mt(o.media_content_id)),s=e(t)?[t]:(t.children??[]).filter(e),n=[];for(let o of s){let p=o.children?.length?o:await this.browse(o.media_content_id);for(let c of p.children??[]){let h=Mt(c.media_content_id).split(":");if(h.length!==3||h[1]!=="browse"||h[2]==="all")continue;let u=c.thumbnail?.match(/\/api\/camera_proxy\/([^?/]+)/);n.push({nvrId:h[0],camId:h[2],name:c.title,entityId:u?.[1]})}}let r=this.hass.entities??{},l=this.hass.devices??{};return this.cameras=i.map((o,p)=>{let c=typeof o=="string"?o:o.entity,h=typeof o=="string"?void 0:o.name,u=this.hass.states[c],_=r[c]?.device_id??void 0,f=_?l[_]:void 0,b=n.find(v=>v.entityId&&_&&r[v.entityId]?.device_id===_);if(b||(b=n.find(v=>v.entityId===c)),!b){let v=[f?.name_by_user,f?.name,u?.attributes.friendly_name].map(Tt);b=n.find(N=>v.includes(Tt(N.name)))??n.find(N=>v.some(st=>st&&st.startsWith(Tt(N.name))))}let I=h??f?.name_by_user??f?.name??b?.name??u?.attributes.friendly_name??c;return{entity:c,name:I,nvrId:b?.nvrId,protectId:b?.camId,color:ie[p%ie.length]}}),this.cameras}camera(i){return this.cameras.find(t=>t.entity===i)}todayKey(){return E(Date.now(),this.tz)}async loadDay(i,t,e=!1){if(!i.protectId||!i.nvrId)return;let s=`${i.entity}|${y(t)}`;if(!e&&this.settled.has(s))return;let n=this.inflight.get(s);if(n)return n;let r=(async()=>{let l=`${i.nvrId}:browse:${i.protectId}:all:range:${t.y}:${t.m}:${t.d}`,o=await this.browse(`${pt}/${l}`),p=Date.now();for(let c of o.children??[]){let h=Pe(c,i.entity,t,this.tz,p);h&&this.events.set(h.id,h)}/TRUNCATED/.test(o.title??"")&&this.truncatedDays.add(s),Pt(t,this.tz)<p-5*6e4&&this.settled.add(s)})().finally(()=>this.inflight.delete(s));return this.inflight.set(s,r),r}async loadDayAll(i,t=!1){await Promise.all(this.cameras.map(e=>this.loadDay(e,i,t).catch(()=>{}))),(!this.oldestDay||y(i)<y(this.oldestDay))&&(this.oldestDay=i)}async ensureRange(i,t,e=this.cameras){let s=this.tz,n=E(i,s),r=E(Math.min(t,Date.now()),s),l=[],o=0;for(;y(n)<=y(r)&&o++<14;){for(let p of e){let c=`${p.entity}|${y(n)}`;!this.settled.has(c)&&!this.inflight.has(c)&&l.push(this.loadDay(p,n).catch(()=>{}))}n=R(n,1)}return l.length?(await Promise.all(l),!0):!1}async loadOlder(){let i=this.oldestDay?R(this.oldestDay,-1):this.todayKey();return await this.loadDayAll(i),i}async refreshToday(){await Promise.all(this.cameras.map(i=>this.loadDay(i,this.todayKey(),!0).catch(()=>{})))}sortedEvents(i){let t=[...this.events.values()];return(i?t.filter(i):t).sort((e,s)=>s.start-e.start)}async sign(i,t=86400){let e=this.signCache.get(i);if(e&&e.exp>Date.now()+6e4)return e.url;let s=this.signInflight.get(i);if(s)return s;let n=this.hass.callWS({type:"auth/sign_path",path:i,expires:t}).then(r=>{let l=this.hass.hassUrl?this.hass.hassUrl(r.path):r.path;return this.signCache.set(i,{url:l,exp:Date.now()+t*1e3}),l}).finally(()=>this.signInflight.delete(i));return this.signInflight.set(i,n),n}videoPath(i,t,e){if(!(!i.nvrId||!i.protectId))return`/api/unifiprotect/video/${i.nvrId}/${i.protectId}/${ht(t)}/${ht(e)}`}snapshotPath(i,t,e=320){if(!(!i.nvrId||!i.protectId))return`/api/unifiprotect/snapshot/${i.nvrId}/${i.protectId}/${ht(t)}?width=${e}`}dayLabelParts(i){return dt(i,this.tz)}};var Te={live:"Live",events:"Events",recordings:"Recordings",timeline:"Timeline",download:"Download",fullscreen:"Fullscreen",all_cameras:"All cameras",today:"Today",yesterday:"Yesterday",no_events:"No events found",loading:"Loading\u2026",load_more:"Load older events",end_reached:"No older events loaded (limit reached)",no_recording:"No recording available at this time",not_mapped:"Could not link this camera to UniFi Protect",now:"Now",zoom_in:"Zoom in",zoom_out:"Zoom out",previous:"Previous",next:"Next",camera:"Camera",filter:"Filter",truncated:'Some days hit the event limit of the integration (option "max_media").',no_cameras:'Add at least one UniFi Protect camera entity under "cameras".',recording:"Recording"},Me={live:"Live",events:"Gebeurtenissen",recordings:"Opnames",timeline:"Tijdlijn",download:"Downloaden",fullscreen:"Volledig scherm",all_cameras:"Alle camera's",today:"Vandaag",yesterday:"Gisteren",no_events:"Geen gebeurtenissen gevonden",loading:"Laden\u2026",load_more:"Oudere gebeurtenissen laden",end_reached:"Geen oudere gebeurtenissen geladen (limiet bereikt)",no_recording:"Geen opname beschikbaar op dit tijdstip",not_mapped:"Deze camera kon niet aan UniFi Protect gekoppeld worden",now:"Nu",zoom_in:"Inzoomen",zoom_out:"Uitzoomen",previous:"Vorige",next:"Volgende",camera:"Camera",filter:"Filter",truncated:'Sommige dagen bereikten de limiet van de integratie (optie "max_media").',no_cameras:'Voeg minstens \xE9\xE9n UniFi Protect camera-entiteit toe onder "cameras".',recording:"Opname"},Re={ring:"Doorbell",person:"Person",vehicle:"Vehicle",plate:"License plate",animal:"Animal",package:"Package",face:"Face",audio:"Audio",motion:"Motion"},Ie={ring:"Deurbel",person:"Persoon",vehicle:"Voertuig",plate:"Kenteken",animal:"Dier",package:"Pakket",face:"Gezicht",audio:"Geluid",motion:"Beweging"};function Y(a){let i=(a??"").toLowerCase().startsWith("nl");return{...i?Me:Te,kind:i?Ie:Re,lang:a||"en"}}var L={ring:"mdi:doorbell",person:"mdi:account",vehicle:"mdi:car",plate:"mdi:card-text-outline",animal:"mdi:paw",package:"mdi:package-variant-closed",face:"mdi:face-recognition",audio:"mdi:volume-high",motion:"mdi:motion-sensor"},U={ring:"#f45b69",person:"#4f8ff7",vehicle:"#f5a623",plate:"#e8b923",animal:"#43b581",package:"#b06ee8",face:"#ff7ab6",audio:"#13c2c2",motion:"#8a8f98"},se=["person","vehicle","plate","animal","package","face","ring","audio","motion"];var X=class extends g{constructor(){super(...arguments);this._tick=0}connectedCallback(){super.connectedCallback(),this._timer=window.setInterval(()=>this._tick++,5e3)}disconnectedCallback(){super.disconnectedCallback(),clearInterval(this._timer)}render(){let t=this.entity?this.hass?.states[this.entity]?.attributes.entity_picture:void 0;if(!t)return d``;let e=`${t}${t.includes("?")?"&":"?"}_t=${this._tick}`;return d`<img src=${e} alt="" />`}};X.properties={hass:{attribute:!1},entity:{attribute:!1},_tick:{state:!0}},X.styles=x`
    :host {
      display: block;
      width: 100%;
      height: 100%;
    }
    img {
      width: 100%;
      height: 100%;
      object-fit: contain;
      display: block;
    }
  `;customElements.get("upc-snapshot-live")||customElements.define("upc-snapshot-live",X);async function ne(a,i,t){let e=window.loadCardHelpers;if(e)try{let r=await(await e()).createCardElement({type:"picture-entity",entity:i,camera_view:"live",show_name:!1,show_state:!1,aspect_ratio:t,tap_action:{action:"none"},hold_action:{action:"none"}});return r.hass=a,r}catch{}let s=document.createElement("upc-snapshot-live");return s.entity=i,s.hass=a,s}var re=x`
  :host {
    display: block;
  }
  ha-card {
    overflow: hidden;
    display: flex;
    flex-direction: column;
    position: relative;
  }
  :host(:fullscreen) ha-card,
  :host(:-webkit-full-screen) ha-card {
    height: 100vh;
    border-radius: 0;
  }
  :host(:fullscreen) .media {
    aspect-ratio: auto;
    flex: 1;
  }
  :host(:fullscreen) .gallery {
    height: auto !important;
    flex: 1;
  }

  button {
    font: inherit;
  }

  /* ---------- media ---------- */
  .media {
    position: relative;
    background: #000;
    aspect-ratio: var(--upc-aspect, 16 / 9);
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
  .live {
    display: flex;
    align-items: center;
    justify-content: center;
    --ha-card-border-radius: 0;
    --ha-card-box-shadow: none;
    --ha-card-border-width: 0;
    --ha-card-background: #000;
  }
  .live > * {
    width: 100%;
  }
  video {
    object-fit: contain;
    background: #000;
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
  .info.recording {
    bottom: 60px;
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
    z-index: 4;
  }
  .menu.overlay {
    position: absolute;
    top: 0;
    left: 0;
    right: 0;
    background: linear-gradient(to bottom, rgba(0, 0, 0, 0.65), rgba(0, 0, 0, 0));
    padding-bottom: 18px;
    color: #fff;
  }
  .menu.static {
    border-bottom: 1px solid var(--divider-color);
    color: var(--primary-text-color);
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
    opacity: 0.85;
    text-decoration: none;
  }
  .mbtn:hover {
    opacity: 1;
    background: rgba(127, 127, 127, 0.25);
  }
  .mbtn.active {
    opacity: 1;
    color: var(--primary-color, #03a9f4);
  }
  .menu.overlay .mbtn.active {
    color: #fff;
    background: var(--primary-color, #03a9f4);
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
    background: rgba(211, 47, 47, 0.9);
    margin-right: 6px;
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
    gap: 6px;
    cursor: pointer;
    padding: 6px 8px;
    border-radius: 18px;
    font-size: 15px;
    font-weight: 500;
    max-width: 100%;
  }
  .cam-btn span {
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
  }
  .cam-btn:hover:not(:disabled) {
    background: rgba(127, 127, 127, 0.25);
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
    min-width: 200px;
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
    min-height: 79px;
    align-items: stretch;
  }
  .carousel .tile {
    width: 140px;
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
  .grid {
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(min(170px, calc(50% - 4px)), 1fr));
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

  /* ---------- timeline ---------- */
  upc-timeline {
    border-top: 1px solid var(--divider-color, rgba(127, 127, 127, 0.2));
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
    padding: 4px 2px;
  }
`;var k=class k extends g{constructor(){super(...arguments);this._failed=!1;this._visible=!1}static io(){return this._io||(this._io=new IntersectionObserver(t=>{for(let e of t){let s=e.target;e.isIntersecting&&(s._visible=!0,s._load())}},{rootMargin:"300px"})),this._io}connectedCallback(){super.connectedCallback(),k.io().observe(this)}disconnectedCallback(){super.disconnectedCallback(),k.io().unobserve(this)}updated(t){t.has("path")&&this.path!==this._loadedFor&&(this._src=void 0,this._failed=!1,this._visible&&this._load())}async _load(){if(!this.path||this._loadedFor===this.path||!k.signer)return;let t=this.path;this._loadedFor=t;try{let e=await k.signer(t);this.path===t&&(this._src=e)}catch{this._failed=!0}}render(){return this._failed||!this.path?d`<div class="ph"><ha-icon icon="mdi:image-off-outline"></ha-icon></div>`:this._src?d`<img src=${this._src} alt="" draggable="false" @error=${()=>this._failed=!0} />${m}`:d`<div class="ph"></div>`}};k.properties={path:{attribute:!1},_src:{state:!0},_failed:{state:!0}},k.styles=x`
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
  `;var J=k;customElements.get("upc-thumb")||customElements.define("upc-thumb",J);var S=6e4,C=60*S,tt=24*C,Rt=[S,2*S,5*S,10*S,15*S,30*S,C,2*C,3*C,6*C,12*C,tt,2*tt],ae=2*S,oe=14*tt,Q=class extends g{constructor(){super(...arguments);this.rows=[];this.events=[];this.start=Date.now()-3*C;this.span=3*C;this.playhead=null;this.selected=null;this.compact=!1;this._width=600;this._hover=null;this._pointers=new Map;this._drag=null;this._previewToken=0;this._fmtCache=new Map}connectedCallback(){super.connectedCallback(),this._ro=new ResizeObserver(t=>{let e=t[0]?.contentRect.width;e&&Math.abs(e-this._width)>1&&(this._width=e)}),this.updateComplete.then(()=>{let t=this.renderRoot.querySelector(".track");t&&this._ro?.observe(t)})}disconnectedCallback(){super.disconnectedCallback(),this._ro?.disconnect(),clearTimeout(this._rangeTimer),clearTimeout(this._previewTimer)}reveal(t,e=!1){let s=this.span*.08;(e||t<this.start+s||t>this.start+this.span-s)&&this._setRange(t-this.span/2,this.span)}_fmt(t){let e=JSON.stringify(t),s=this._fmtCache.get(e);return s||(s=new Intl.DateTimeFormat(this.i18n?.lang??"en",{...t,timeZone:this.tz}),this._fmtCache.set(e,s)),s}_setRange(t,e){e=Math.min(oe,Math.max(ae,e));let s=Date.now()+e*.15-e;t=Math.min(t,s),this.start=t,this.span=e,clearTimeout(this._rangeTimer),this._rangeTimer=window.setTimeout(()=>{this.dispatchEvent(new CustomEvent("range-changed",{detail:{start:this.start,end:this.start+this.span,span:this.span},bubbles:!0,composed:!0}))},250)}_zoom(t,e=.5){let s=this.start+this.span*e,n=Math.min(oe,Math.max(ae,this.span*t));this._setRange(s-n*e,n)}_now(){this._setRange(Date.now()-this.span*.85,this.span)}_frac(t){let s=this.renderRoot.querySelector(".track").getBoundingClientRect();return Math.min(1,Math.max(0,(t-s.left)/s.width))}_onWheel(t){if(t.preventDefault(),Math.abs(t.deltaX)>Math.abs(t.deltaY)){this._setRange(this.start+t.deltaX/this._width*this.span,this.span);return}this._zoom(Math.exp(t.deltaY*.0015),this._frac(t.clientX))}_onPointerDown(t){if(t.target.closest(".controls"))return;let e=t.composedPath()[0],s=e.closest?.(".row")?.dataset.row,n=e.closest?.(".ev")?.dataset.id;if(t.currentTarget.setPointerCapture(t.pointerId),this._pointers.set(t.pointerId,{x:t.clientX}),this._pointers.size===2){let[r,l]=[...this._pointers.values()];this._drag={x:(r.x+l.x)/2,start:this.start,moved:!0,pinch:Math.abs(r.x-l.x),span:this.span}}else this._drag={x:t.clientX,start:this.start,moved:!1,row:s,evId:n}}_onPointerMove(t){this._pointers.has(t.pointerId)&&this._pointers.set(t.pointerId,{x:t.clientX});let e=this._drag;if(e&&this._pointers.size){if(e.pinch!==void 0&&this._pointers.size===2){let[n,r]=[...this._pointers.values()],l=Math.max(10,Math.abs(n.x-r.x)),o=(e.span??this.span)*(e.pinch/l),p=this._frac((n.x+r.x)/2),c=e.start+(e.span??this.span)*p;this._setRange(c-o*p,o);return}let s=t.clientX-e.x;if(Math.abs(s)>4&&(e.moved=!0),e.moved){this._setRange(e.start-s/this._width*this.span,this.span),this._hover=null;return}}t.pointerType==="mouse"&&this._updateHover(t)}_onPointerUp(t){let e=this._drag;if(this._pointers.delete(t.pointerId),this._pointers.size||(this._drag=null,!e||e.moved))return;let s=this.start+this._frac(t.clientX)*this.span;if(e.evId){let r=this.events.find(l=>l.id===e.evId);if(r){this.dispatchEvent(new CustomEvent("event-click",{detail:{event:r},bubbles:!0,composed:!0}));return}}if(s>Date.now())return;let n=e.row??(this.rows.length===1?this.rows[0].id:void 0);n&&this.dispatchEvent(new CustomEvent("seek",{detail:{time:s,camera:n},bubbles:!0,composed:!0}))}_onLeave(){this._hover=null,this._preview=void 0,clearTimeout(this._previewTimer)}_updateHover(t){let e=this._frac(t.clientX),s=this.start+e*this.span,n=t.composedPath()[0],r=n.closest?.(".row"),l=n.closest?.(".ev"),o=r?.dataset.row??(this.rows.length===1?this.rows[0].id:void 0),p=l?.dataset.id?this.events.find(h=>h.id===l.dataset.id):void 0,c=this._hover?.row;if(this._hover={x:e*this._width,t:s,row:o,ev:p},c!==o&&(this._preview=void 0),clearTimeout(this._previewTimer),this.previewFn&&o&&s<Date.now()){let h=++this._previewToken;this._previewTimer=window.setTimeout(async()=>{let u=await this.previewFn(o,s).catch(()=>{});h===this._previewToken&&(this._preview=u)},350)}}_ticks(){let t=this._width/this.span,e=this.compact?70:85,s=Rt.find(c=>c*t>=e)??Rt[Rt.length-1],n=W(this.start,this.tz??Intl.DateTimeFormat().resolvedOptions().timeZone),r=Math.ceil((this.start+n)/s)*s-n,l=[],o=this._fmt({hour:"2-digit",minute:"2-digit",hourCycle:"h23"}),p=this._fmt({weekday:"short",day:"numeric",month:"short"});for(let c=r;c<=this.start+this.span;c+=s){let h=(c+W(c,this.tz??"UTC"))%tt===0;l.push({t:c,label:s>=tt||h?p.format(c):o.format(c),major:h})}return l}_pct(t){return(t-this.start)/this.span*100}render(){let t=this.start+this.span,e=Date.now(),s=this._ticks(),n=this.events.filter(u=>u.end>=this.start&&u.start<=t),r=new Map;for(let u of n){let _=r.get(u.camera)??[];_.push(u),r.set(u.camera,_)}let l=this._pct(e),o=this._fmt({hour:"2-digit",minute:"2-digit",second:"2-digit",hourCycle:"h23"}),p=this._fmt({weekday:"short",day:"numeric",month:"short"}),c=this._hover,h=c?.row?this.rows.find(u=>u.id===c.row)?.name:void 0;return d`
      <div
        class="track"
        @wheel=${this._onWheel}
        @pointerdown=${this._onPointerDown}
        @pointermove=${this._onPointerMove}
        @pointerup=${this._onPointerUp}
        @pointercancel=${this._onPointerUp}
        @pointerleave=${this._onLeave}
      >
        <div class="ruler">
          ${s.map(u=>d`<div class="tick ${u.major?"major":""}" style="left:${this._pct(u.t)}%">
              <span>${u.label}</span>
            </div>`)}
        </div>
        <div class="rows">
          ${s.map(u=>d`<div class="grid ${u.major?"major":""}" style="left:${this._pct(u.t)}%"></div>`)}
          ${this.rows.map(u=>d`<div class="row" data-row=${u.id}>
              ${this.compact?m:d`<span class="row-label"><i style="background:${u.color}"></i>${u.name}</span>`}
              ${(r.get(u.id)??[]).map(_=>{let f=Math.max(-1,this._pct(_.start)),b=Math.min(101,this._pct(_.end)),I=Math.max(0,b-f),v=I/100*this._width>26;return d`<div
                  class="ev ${_.id===this.selected?"sel":""}"
                  data-id=${_.id}
                  style="left:${f}%;width:${I}%;--c:${U[_.primary]}"
                >
                  ${v?d`<ha-icon icon=${L[_.primary]}></ha-icon>`:m}
                </div>`})}
            </div>`)}
        </div>
        ${l<100?d`<div class="future" style="left:${Math.max(0,l)}%"></div>`:m}
        ${this.playhead!=null&&this.playhead>=this.start&&this.playhead<=t?d`<div class="playhead" style="left:${this._pct(this.playhead)}%"></div>`:m}
        ${c?d`<div class="hover-line" style="left:${c.x}px"></div>
              <div
                class="tip ${c.x>this._width/2?"left":""}"
                style="left:${c.x}px"
              >
                ${this._preview&&!c.ev?d`<img src=${this._preview} alt="" />`:m}
                ${c.ev&&c.ev.thumb?d`<upc-thumb .path=${c.ev.thumb}></upc-thumb>`:m}
                <div class="tip-text">
                  ${c.ev?d`<b>${this.i18n.kind[c.ev.primary]}</b>${c.ev.detail&&c.ev.primary!=="motion"?d` · ${c.ev.detail}`:m}<br />`:m}
                  ${h?d`${h} · `:m}${p.format(c.t)} ${o.format(c.t)}
                </div>
              </div>`:m}
        <div class="controls">
          <button title=${this.i18n.zoom_out} @click=${()=>this._zoom(2)}><ha-icon icon="mdi:magnify-minus-outline"></ha-icon></button>
          <button title=${this.i18n.zoom_in} @click=${()=>this._zoom(.5)}><ha-icon icon="mdi:magnify-plus-outline"></ha-icon></button>
          <button title=${this.i18n.now} @click=${()=>this._now()}><ha-icon icon="mdi:page-last"></ha-icon></button>
        </div>
      </div>
    `}};Q.properties={rows:{attribute:!1},events:{attribute:!1},start:{type:Number},span:{type:Number},playhead:{attribute:!1},selected:{attribute:!1},tz:{attribute:!1},i18n:{attribute:!1},previewFn:{attribute:!1},compact:{type:Boolean,reflect:!0},_width:{state:!0},_hover:{state:!0},_preview:{state:!0}},Q.styles=x`
    :host {
      display: block;
      user-select: none;
      -webkit-user-select: none;
      touch-action: pan-y;
      --row-h: 30px;
    }
    :host([compact]) {
      --row-h: 26px;
    }
    .track {
      position: relative;
      cursor: grab;
      background: var(--upc-timeline-bg, rgba(127, 127, 127, 0.06));
    }
    .track:active {
      cursor: grabbing;
    }
    .ruler {
      position: relative;
      height: 22px;
      border-bottom: 1px solid var(--divider-color, rgba(127, 127, 127, 0.25));
    }
    .tick {
      position: absolute;
      top: 0;
      bottom: 0;
      border-left: 1px solid var(--divider-color, rgba(127, 127, 127, 0.3));
    }
    .tick span {
      position: absolute;
      left: 4px;
      top: 3px;
      font-size: 11px;
      white-space: nowrap;
      color: var(--secondary-text-color);
    }
    .tick.major span {
      font-weight: 600;
      color: var(--primary-text-color);
    }
    .rows {
      position: relative;
      padding: 2px 0;
    }
    .grid {
      position: absolute;
      top: 0;
      bottom: 0;
      border-left: 1px dashed rgba(127, 127, 127, 0.15);
      pointer-events: none;
    }
    .grid.major {
      border-left: 1px solid rgba(127, 127, 127, 0.35);
    }
    .row {
      position: relative;
      height: calc(var(--row-h) + 4px);
    }
    .row-label {
      position: absolute;
      left: 6px;
      top: 50%;
      transform: translateY(-50%);
      z-index: 2;
      font-size: 11px;
      padding: 1px 6px 1px 4px;
      border-radius: 9px;
      background: var(--card-background-color, #fff);
      opacity: 0.85;
      pointer-events: none;
      white-space: nowrap;
      display: flex;
      align-items: center;
      gap: 4px;
      color: var(--primary-text-color);
    }
    .row-label i {
      width: 8px;
      height: 8px;
      border-radius: 50%;
      display: inline-block;
    }
    .ev {
      position: absolute;
      top: 5px;
      bottom: 5px;
      min-width: 4px;
      border-radius: 4px;
      background: var(--c);
      opacity: 0.85;
      cursor: pointer;
      display: flex;
      align-items: center;
      justify-content: center;
      overflow: hidden;
      box-sizing: border-box;
      transition: opacity 0.15s;
    }
    .ev:hover {
      opacity: 1;
      z-index: 3;
    }
    .ev.sel {
      opacity: 1;
      outline: 2px solid var(--primary-text-color);
      outline-offset: 1px;
      z-index: 3;
    }
    .ev ha-icon {
      --mdc-icon-size: 15px;
      color: #fff;
    }
    .future {
      position: absolute;
      top: 0;
      bottom: 0;
      right: 0;
      background: repeating-linear-gradient(
        -45deg,
        rgba(127, 127, 127, 0.08),
        rgba(127, 127, 127, 0.08) 4px,
        transparent 4px,
        transparent 8px
      );
      border-left: 2px solid var(--error-color, #db4437);
      pointer-events: none;
    }
    .playhead {
      position: absolute;
      top: 0;
      bottom: 0;
      width: 2px;
      margin-left: -1px;
      background: var(--primary-color, #03a9f4);
      box-shadow: 0 0 4px var(--primary-color, #03a9f4);
      pointer-events: none;
      z-index: 4;
    }
    .hover-line {
      position: absolute;
      top: 0;
      bottom: 0;
      width: 1px;
      background: var(--primary-text-color);
      opacity: 0.5;
      pointer-events: none;
      z-index: 4;
    }
    .tip {
      position: absolute;
      bottom: calc(100% - 22px);
      transform: translate(8px, 0);
      pointer-events: none;
      z-index: 6;
      background: var(--card-background-color, #222);
      color: var(--primary-text-color);
      border-radius: 8px;
      box-shadow: 0 2px 10px rgba(0, 0, 0, 0.35);
      font-size: 12px;
      overflow: hidden;
      max-width: 220px;
    }
    .rows,
    .ruler {
      overflow: hidden;
    }
    .tip.left {
      transform: translate(calc(-100% - 8px), 0);
    }
    .tip img,
    .tip upc-thumb {
      display: block;
      width: 200px;
      aspect-ratio: 16 / 9;
      object-fit: cover;
    }
    .tip-text {
      padding: 6px 8px;
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
    }
    .controls {
      position: absolute;
      right: 4px;
      top: 0;
      height: 22px;
      display: flex;
      gap: 2px;
      z-index: 5;
    }
    .controls button {
      border: none;
      background: var(--card-background-color, transparent);
      color: var(--secondary-text-color);
      cursor: pointer;
      padding: 0 3px;
      border-radius: 4px;
      display: flex;
      align-items: center;
    }
    .controls button:hover {
      color: var(--primary-text-color);
    }
    .controls ha-icon {
      --mdc-icon-size: 18px;
    }
  `;customElements.get("upc-timeline")||customElements.define("upc-timeline",Q);var De=a=>[{name:"cameras",selector:{entity:{multiple:!0,filter:{domain:"camera",integration:"unifiprotect"}}}},{type:"grid",name:"",schema:[{name:"view",selector:{select:{mode:"dropdown",options:[{value:"live",label:"Live"},{value:"gallery",label:a?"Gebeurtenissen":"Events"},{value:"timeline",label:a?"Tijdlijn":"Timeline"}]}}},{name:"aspect_ratio",selector:{text:{}}},{name:"show_carousel",selector:{boolean:{}}},{name:"show_timeline",selector:{boolean:{}}},{name:"timeline_hours",selector:{number:{min:1,max:72,mode:"box",unit_of_measurement:"h"}}},{name:"recording_window",selector:{number:{min:1,max:60,mode:"box",unit_of_measurement:"min"}}},{name:"clip_padding",selector:{number:{min:0,max:30,mode:"box",unit_of_measurement:"s"}}},{name:"max_days",selector:{number:{min:1,max:365,mode:"box",unit_of_measurement:"d"}}},{name:"refresh_interval",selector:{number:{min:0,max:600,mode:"box",unit_of_measurement:"s"}}},{name:"title",selector:{text:{}}}]}],ze={cameras:["Cameras","Camera's"],view:["Default view","Standaardweergave"],aspect_ratio:["Aspect ratio","Beeldverhouding"],show_carousel:["Show event thumbnails","Toon miniaturen"],show_timeline:["Show timeline","Toon tijdlijn"],timeline_hours:["Timeline span","Tijdlijn bereik"],recording_window:["Recording segment length","Lengte opnamesegment"],clip_padding:["Clip padding","Marge rond clip"],max_days:["Max days back","Max dagen terug"],refresh_interval:["Refresh interval (0 = off)","Verversen (0 = uit)"],title:["Title (optional)","Titel (optioneel)"]},et=class extends g{constructor(){super(...arguments);this._computeLabel=t=>{let e=ze[t.name];return e?e[this._nl?1:0]:t.name}}setConfig(t){this._config=t}get _nl(){return Y(this.hass?.locale?.language??this.hass?.language).lang.startsWith("nl")}_changed(t){let e={...t.detail.value},s=new Map((this._config?.cameras??[]).filter(n=>typeof n!="string").map(n=>[n.entity,n]));e.cameras=(e.cameras??[]).map(n=>s.get(n)??n),this.dispatchEvent(new CustomEvent("config-changed",{detail:{config:e},bubbles:!0,composed:!0}))}render(){if(!this.hass||!this._config)return d``;let t={show_carousel:!0,show_timeline:!0,view:"live",...this._config,cameras:(this._config.cameras??[]).map(e=>typeof e=="string"?e:e.entity)};return d`<ha-form
      .hass=${this.hass}
      .data=${t}
      .schema=${De(this._nl)}
      .computeLabel=${this._computeLabel}
      @value-changed=${this._changed}
    ></ha-form>`}};et.properties={hass:{attribute:!1},_config:{state:!0}},et.styles=x`
    :host {
      display: block;
    }
  `;customElements.get("unifi-protect-card-editor")||customElements.define("unifi-protect-card-editor",et);var Oe="0.1.0",mt=36e5;console.info(`%c UNIFI-PROTECT-CARD %c v${Oe} `,"color:#fff;background:#006fff;font-weight:700","color:#006fff");var it=class extends g{constructor(){super(...arguments);this._api=new G;this._i18n=Y("en");this._media="live";this._layout="viewer";this._camera="";this._navList=[];this._clipBase=0;this._videoError=!1;this._playhead=null;this._filters=new Set;this._galleryCam="all";this._ready=!1;this._ver=0;this._camMenu=!1;this._loadingOlder=!1;this._endReached=!1;this._width=0;this._dlProgress=null;this._recPaused=!1;this._rate=1;this._tlStart=Date.now()-3*mt;this._tlSpan=3*mt;this._initStarted=!1;this._liveEls=new Map;this._playToken=0;this._sentinelVisible=new Set;this._passesFilter=t=>this._filters.size===0||t.kinds.some(e=>this._filters.has(e));this._previewFn=async(t,e)=>{let s=this._api.camera(t);if(!s)return;let n=this._api.snapshotPath(s,e,360);return n?this._api.sign(n,300):void 0}}static getConfigElement(){return document.createElement("unifi-protect-card-editor")}static getStubConfig(t){return{cameras:Object.values(t.entities??{}).filter(s=>s.platform==="unifiprotect"&&s.entity_id.startsWith("camera.")&&!s.hidden).map(s=>s.entity_id).filter(s=>!/package|insecure|_medium|_low/.test(s)).slice(0,4)}}setConfig(t){if(!t||!Array.isArray(t.cameras))throw new Error("cameras: list of camera entities is required");let e=JSON.stringify(this._config?.cameras);this._config={view:"live",show_carousel:!0,show_timeline:!0,timeline_hours:3,recording_window:10,clip_padding:3,max_days:30,refresh_interval:30,aspect_ratio:"16:9",...t},this._tlSpan=(this._config.timeline_hours??3)*mt,this._tlStart=Date.now()-this._tlSpan*.9,this._filters=new Set(t.default_filters??[]);let s=this._config.view;this._layout=s==="gallery"?"gallery":s==="timeline"?"timeline":"viewer";let n=t.cameras[0];this._camera=typeof n=="string"?n:n?.entity??"",e!==void 0&&e!==JSON.stringify(t.cameras)&&(this._initStarted=!1,this._ready=!1,this._api=new G,this._liveEls.clear(),this._hass&&(this.hass=this._hass))}getCardSize(){return 9}getGridOptions(){return{columns:12,min_columns:6,rows:"auto"}}set hass(t){let e=!this._hass;this._hass=t,this._api.hass=t,J.signer=n=>this._api.sign(n);let s=t.locale?.language??t.language;(e||s!==this._i18n.lang)&&(this._i18n=Y(s),this.requestUpdate());for(let n of this._liveEls.values())n.hass=t;!this._initStarted&&this._config&&this._init()}get hass(){return this._hass}connectedCallback(){super.connectedCallback(),this._startRefresh(),this._ro=new ResizeObserver(t=>{let e=t[0]?.contentRect.width;e&&Math.abs(e-this._width)>2&&(this._width=e)}),this._ro.observe(this)}disconnectedCallback(){super.disconnectedCallback(),clearInterval(this._refreshTimer),this._io?.disconnect(),this._io=void 0,this._ro?.disconnect(),this._abort?.abort()}_startRefresh(){clearInterval(this._refreshTimer);let t=this._config?.refresh_interval??30;t<=0||(this._refreshTimer=window.setInterval(async()=>{!this._ready||document.hidden||(await this._api.refreshToday(),this._ver++)},t*1e3))}async _init(){if(!(!this._hass||!this._config)){if(this._initStarted=!0,this._error=void 0,!this._config.cameras.length){this._error=this._i18n.no_cameras;return}this._ensureLive(this._camera);try{await this._api.discover(this._config.cameras),this._ready=!0,await this._api.loadDayAll(this._api.todayKey()),this._ver++,await this._api.loadOlder(),this._ver++}catch(t){this._error=t instanceof Z?t.message:String(t?.message??t)}this._startRefresh()}}async _ensureLive(t){if(!t||!this._hass||this._liveEls.has(t))return;let e=await ne(this._hass,t,this._config.aspect_ratio??"16:9");this._liveEls.set(t,e),this.requestUpdate()}updated(t){this._observeSentinels(),t.has("_event")&&this._event&&this.renderRoot.querySelector(`.carousel [data-id="${this._event.id}"]`)?.scrollIntoView({block:"nearest",inline:"center",behavior:"smooth"})}_observeSentinels(){this._io||(this._io=new IntersectionObserver(t=>{for(let e of t){let s=e.target.dataset.sentinel;e.isIntersecting?(this._sentinelVisible.add(s),this._loadOlder()):this._sentinelVisible.delete(s)}},{rootMargin:"200px"})),this._io.disconnect(),this._sentinelVisible.clear(),this.renderRoot.querySelectorAll("[data-sentinel]").forEach(t=>this._io.observe(t))}async _loadOlder(){if(!(this._loadingOlder||this._endReached||!this._ready)){this._loadingOlder=!0;try{let t=await this._api.loadOlder(),e=this._api.todayKey(),s=R(e,-(this._config.max_days??30));y(t)<=y(s)&&(this._endReached=!0),this._ver++}finally{this._loadingOlder=!1}await this.updateComplete,this._sentinelVisible.size&&!this._endReached&&setTimeout(()=>this._loadOlder(),50)}}_cameraEvents(t){return this._api.sortedEvents(e=>e.camera===t&&this._passesFilter(e))}_galleryEvents(){return this._api.sortedEvents(t=>(this._galleryCam==="all"||t.camera===this._galleryCam)&&this._passesFilter(t))}_camName(t){return this._api.camera(t)?.name??this._hass?.states[t]?.attributes.friendly_name??t}_fmt(t,e){let s=this._hass?.locale?.time_zone==="server"?this._hass.config.time_zone:void 0;return new Intl.DateTimeFormat(this._i18n.lang,{...e,timeZone:s}).format(t)}_time(t,e=!1){return this._fmt(t,{hour:"2-digit",minute:"2-digit",...e?{second:"2-digit"}:{},hourCycle:"h23"})}_dayLabel(t){let e=this._api.tz,s=y(E(t,e)),n=this._api.todayKey();return s===y(n)?this._i18n.today:s===y(R(n,-1))?this._i18n.yesterday:this._fmt(t,{weekday:"long",day:"numeric",month:"long"})}_setCamera(t){this._camMenu=!1,!(t===this._camera&&this._media==="live")&&(this._camera=t,this._ensureLive(t),this._goLive())}_goLive(){this._playToken++,this._releaseBlob(),this._media="live",this._layout==="gallery"&&(this._layout="viewer"),this._event=void 0,this._rec=void 0,this._videoSrc=void 0,this._videoError=!1,this._playhead=null,this._ensureLive(this._camera),this._timeline()?.reveal(Date.now())}_timeline(){return this.renderRoot?.querySelector("upc-timeline")}_releaseBlob(){this._abort?.abort(),this._abort=void 0,this._blobUrl&&URL.revokeObjectURL(this._blobUrl),this._blobUrl=void 0,this._dlProgress=null}async _loadClip(t,e){let s=new AbortController;this._abort=s,this._dlProgress=0;let n=await fetch(t,{signal:s.signal,credentials:"same-origin"});if(!n.ok||!n.body)throw new Error(`HTTP ${n.status}`);let r=parseInt(n.headers.get("Content-Length")??"0",10),l=n.body.getReader(),o=[],p=0,c=0;for(;;){let{done:h,value:u}=await l.read();if(h)break;if(o.push(u),p+=u.length,e!==this._playToken){s.abort();return}let _=performance.now();r&&_-c>100&&(this._dlProgress=p/r,c=_)}e===this._playToken&&(this._blobUrl=URL.createObjectURL(new Blob(o,{type:"video/mp4"})),this._dlProgress=null,this._videoSrc=this._blobUrl)}async _playEvent(t,e){let s=this._api.camera(t.camera);if(!s)return;let n=++this._playToken;this._releaseBlob(),this._navList=e??this._cameraEvents(t.camera),this._camera=t.camera,this._event=t,this._rec=void 0,this._media="clip",this._layout==="gallery"&&(this._layout="viewer"),this._videoError=!1,this._videoSrc=void 0;let r=(this._config.clip_padding??3)*1e3;this._clipBase=t.start-r,this._playhead=t.start;let l=this._api.videoPath(s,t.start-r,t.end+r);if(await this.updateComplete,this._timeline()?.reveal(t.start),!!l)try{let o=await this._api.sign(l,3600);if(n!==this._playToken)return;let p=(this._config.clip_download_limit??300)*1e3;t.end-t.start+2*r<=p?await this._loadClip(o,n):this._videoSrc=o}catch(o){if(o?.name==="AbortError")return;n===this._playToken&&(this._dlProgress=null,this._videoError=!0)}}async _playRecording(t,e){let s=this._api.camera(t);if(!s)return;let n=Date.now(),r=this.renderRoot.querySelector("video");if(this._media==="recording"&&this._rec?.camera===t&&r&&!this._videoError){let c=(e-this._rec.segStart)/1e3;for(let h=0;h<r.seekable.length;h++)if(c>=r.seekable.start(h)&&c<=r.seekable.end(h)&&r.seekable.end(h)>0){r.currentTime=c,this._playhead=e;return}}let l=Math.min(e+(this._config.recording_window??10)*6e4,n-3e3);if(l-e<5e3){this._camera=t,this._goLive();return}let o=++this._playToken;this._releaseBlob(),this._camera=t,this._event=void 0,this._media="recording",this._layout==="gallery"&&(this._layout="viewer"),this._rec={camera:t,segStart:e,segEnd:l,seekTo:0},this._clipBase=e,this._playhead=e,this._videoError=!1,this._videoSrc=void 0,this._recPaused=!1;let p=this._api.videoPath(s,e,l);if(p)try{let c=await this._api.sign(p,3600);o===this._playToken&&(this._videoSrc=c)}catch{o===this._playToken&&(this._videoError=!0)}}_recJump(t){if(!this._rec)return;let e=Math.min(Date.now()-6e3,(this._playhead??this._rec.segStart)+t*1e3);this._playRecording(this._rec.camera,e)}_recTogglePlay(){let t=this.renderRoot.querySelector("video");t&&(t.paused?t.play().catch(()=>{}):t.pause())}_recCycleRate(){let t=[1,2,4,8];this._rate=t[(t.indexOf(this._rate)+1)%t.length];let e=this.renderRoot.querySelector("video");e&&(e.playbackRate=this._rate)}_recScrub(t){if(!this._rec)return;let e=parseFloat(t.target.value)/1e3;this._playRecording(this._rec.camera,this._rec.segStart+e*(this._rec.segEnd-this._rec.segStart))}_onTimeUpdate(t){let e=t.target,s=this._clipBase+e.currentTime*1e3;(this._playhead==null||Math.abs(s-this._playhead)>400)&&(this._playhead=s,this._media==="recording"&&this._timeline()?.reveal(s))}_onEnded(){if(this._media==="recording"&&this._rec){let t=this._rec.segEnd;t<Date.now()-1e4?this._playRecording(this._rec.camera,t):this._goLive()}}_step(t){if(!this._event)return;let e=this._navList.length?this._navList:this._cameraEvents(this._camera),s=e.findIndex(r=>r.id===this._event.id),n=e[s+t];n&&this._playEvent(n,e)}_toggleFilter(t){let e=new Set(this._filters);e.has(t)?e.delete(t):e.add(t),this._filters=e}_onRangeChanged(t){if(this._tlStart=t.detail.start,this._tlSpan=t.detail.span,t.detail.span>72*mt)return;let e=this._layout==="timeline"?this._api.cameras:this._api.cameras.filter(s=>s.entity===this._camera);this._api.ensureRange(t.detail.start,t.detail.end,e).then(s=>{s&&this._ver++})}_toggleFullscreen(){let t=document;if(t.fullscreenElement||t.webkitFullscreenElement){(t.exitFullscreen??t.webkitExitFullscreen)?.call(t);return}let e=this;e.requestFullscreen?e.requestFullscreen().catch(()=>{}):e.webkitRequestFullscreen?e.webkitRequestFullscreen():this.renderRoot.querySelector("video")?.webkitEnterFullscreen?.()}_downloadName(){let t=this._camName(this._camera).replace(/[^\w-]+/g,"_"),e=this._media==="clip"?this._event?.start:this._rec?.segStart,s=e?new Date(e).toISOString().slice(0,19).replace(/[:T]/g,"-"):"clip";return`${t}_${s}.mp4`}_aspect(){let[t,e]=(this._config.aspect_ratio??"16:9").split(/[:/x]/).map(s=>parseFloat(s));return t&&e?`${t} / ${e}`:"16 / 9"}render(){if(!this._config)return m;let t=this._i18n;if(this._error&&!this._ready)return d`<ha-card><div class="error"><ha-icon icon="mdi:alert-circle-outline"></ha-icon>${this._error}</div></ha-card>`;let e=this._layout;return d`
      <ha-card class="layout-${e}" style="--upc-aspect:${this._aspect()}">
        ${e==="gallery"?d`${this._renderMenu(!0)}${this._renderGallery()}`:d`
          <div class="media">
            ${this._renderMedia()}
            ${this._renderMenu(!1)}
          </div>
          ${e==="viewer"&&this._config.show_carousel?this._renderCarousel():m}
          ${this._config.show_timeline||e==="timeline"?this._renderTimeline(e==="timeline"):m}
        `}
        ${this._error&&this._ready?d`<div class="warn">${this._error}</div>`:m}
        ${!this._ready&&!this._error?d`<div class="loading-bar"></div>`:m}
      </ha-card>
    `}_renderMenu(t){let e=this._i18n,s=this._config.cameras.map(l=>typeof l=="string"?l:l.entity),n=(this._media==="clip"||this._media==="recording")&&this._videoSrc&&this._layout!=="gallery",r=(l,o,p,c)=>d`<button class="mbtn ${p?"active":""}" title=${o} @click=${c}><ha-icon icon=${l}></ha-icon></button>`;return d`
      <div class="menu ${t?"static":"overlay"}">
        <div class="cam-select">
          <button class="cam-btn" @click=${()=>this._camMenu=!this._camMenu} ?disabled=${s.length<2}>
            <ha-icon icon="mdi:cctv"></ha-icon>
            <span>${this._config.title??this._camName(this._camera)}</span>
            ${s.length>1?d`<ha-icon class="chev" icon="mdi:chevron-down"></ha-icon>`:m}
          </button>
          ${this._camMenu?d`<div class="cam-menu">
                ${s.map(l=>d`<button class=${l===this._camera?"active":""} @click=${()=>this._setCamera(l)}>
                    <i style="background:${this._api.camera(l)?.color??"#888"}"></i>${this._camName(l)}
                  </button>`)}
              </div>`:m}
        </div>
        <div class="spacer"></div>
        ${this._media!=="live"||this._layout==="gallery"?m:d`<span class="live-badge"><i></i>LIVE</span>`}
        ${r("mdi:cctv",e.live,this._media==="live"&&this._layout==="viewer",()=>{this._layout="viewer",this._goLive()})}
        ${r("mdi:filmstrip-box-multiple",e.events,this._layout==="gallery",()=>{this._layout=this._layout==="gallery"?"viewer":"gallery",this._layout==="gallery"&&this._galleryCam!=="all"&&(this._galleryCam=this._camera)})}
        ${r("mdi:chart-gantt",e.timeline,this._layout==="timeline",()=>{this._layout=this._layout==="timeline"?"viewer":"timeline"})}
        ${n?d`<a class="mbtn" title=${e.download} href=${this._videoSrc} download=${this._downloadName()} target="_blank" rel="noopener"
              ><ha-icon icon="mdi:download"></ha-icon
            ></a>`:m}
        ${r("mdi:fullscreen",e.fullscreen,!1,()=>this._toggleFullscreen())}
      </div>
    `}_renderMedia(){let t=this._i18n;if(this._media==="live"){let l=this._liveEls.get(this._camera),o=this._config.cameras.map(c=>typeof c=="string"?c:c.entity),p=o.indexOf(this._camera);return d`<div class="live">${l??d`<div class="spinner"></div>`}</div>
        ${o.length>1?d`<button class="nav prev" title=${t.previous} @click=${()=>this._setCamera(o[(p-1+o.length)%o.length])}>
                <ha-icon icon="mdi:chevron-left"></ha-icon></button
              ><button class="nav next" title=${t.next} @click=${()=>this._setCamera(o[(p+1)%o.length])}>
                <ha-icon icon="mdi:chevron-right"></ha-icon>
              </button>`:m}`}let e=this._event,s=this._navList,n=e?s.findIndex(l=>l.id===e.id):-1,r=this._media==="clip"?e?.start:this._rec?.segStart;return d`
      ${this._videoSrc&&!this._videoError?d`<video
            src=${this._videoSrc}
            autoplay
            muted
            playsinline
            ?controls=${this._media==="clip"}
            @timeupdate=${this._onTimeUpdate}
            @ended=${this._onEnded}
            @play=${()=>this._recPaused=!1}
            @pause=${()=>this._recPaused=!0}
            @loadedmetadata=${l=>{this._media==="recording"&&(l.target.playbackRate=this._rate)}}
            @click=${()=>this._media==="recording"&&this._recTogglePlay()}
            @error=${()=>this._videoError=!0}
          ></video>`:this._videoError?d`<div class="msg"><ha-icon icon="mdi:video-off-outline"></ha-icon>${t.no_recording}</div>`:d`<div class="spinner"></div>
              ${this._dlProgress!=null&&this._dlProgress>0?d`<div class="dl"><div style="width:${Math.round(this._dlProgress*100)}%"></div></div>`:m}`}
      ${this._media==="recording"&&this._rec?this._renderRecControls():m}
      ${this._media==="clip"&&e?d`
            ${n>0?d`<button class="nav prev" title=${t.previous} @click=${()=>this._step(-1)}><ha-icon icon="mdi:chevron-left"></ha-icon></button>`:m}
            ${n>=0&&n<s.length-1?d`<button class="nav next" title=${t.next} @click=${()=>this._step(1)}><ha-icon icon="mdi:chevron-right"></ha-icon></button>`:m}
          `:m}
      <div class="info ${this._media}">
        <span class="dot" style="background:${this._api.camera(this._camera)?.color}"></span>
        ${this._camName(this._camera)}
        ${r?d` · ${this._dayLabel(r)} ${this._time(this._playhead??r,!0)}`:m}
        ${this._media==="clip"&&e?d`${e.kinds.filter(l=>l!=="motion"||e.kinds.length===1).map(l=>d`<span class="kchip" style="--c:${U[l]}"><ha-icon icon=${L[l]}></ha-icon>${this._i18n.kind[l]}</span>`)}
              ${e.detail&&(e.kinds.includes("vehicle")||e.kinds.includes("audio"))?d`<span class="detail">${e.detail}</span>`:m}`:d`<span class="kchip rec"><ha-icon icon="mdi:record-rec"></ha-icon>${t.recording}</span>`}
      </div>
    `}_renderRecControls(){let t=this._i18n,e=this._rec,s=e.segEnd-e.segStart,n=this._playhead!=null?Math.min(1,Math.max(0,(this._playhead-e.segStart)/s)):0;return d`
      <div class="rec-controls" @pointerdown=${r=>r.stopPropagation()}>
        <button title=${this._recPaused?"Play":"Pause"} @click=${this._recTogglePlay}>
          <ha-icon icon=${this._recPaused?"mdi:play":"mdi:pause"}></ha-icon>
        </button>
        <button title="-30s" @click=${()=>this._recJump(-30)}><ha-icon icon="mdi:rewind-30"></ha-icon></button>
        <button title="+30s" @click=${()=>this._recJump(30)}><ha-icon icon="mdi:fast-forward-30"></ha-icon></button>
        <span class="rc-time">${this._time(e.segStart)}</span>
        <input
          type="range"
          min="0"
          max="1000"
          .value=${String(Math.round(n*1e3))}
          @change=${this._recScrub}
          aria-label=${t.recording}
        />
        <span class="rc-time">${this._time(e.segEnd)}</span>
        <button class="rate" title="Speed" @click=${this._recCycleRate}>${this._rate}×</button>
      </div>
    `}_renderCarousel(){let t=this._i18n,e=this._api.camera(this._camera),s=this._cameraEvents(this._camera);return d`
      <div class="carousel" @wheel=${n=>{let r=n.currentTarget;Math.abs(n.deltaY)>Math.abs(n.deltaX)&&(r.scrollLeft+=n.deltaY,n.preventDefault())}}>
        ${this._ready&&e&&!e.protectId?d`<div class="empty">${t.not_mapped}</div>`:m}
        ${s.map(n=>this._renderTile(n,s,!0))}
        ${this._ready&&!s.length&&!this._loadingOlder&&e?.protectId?d`<div class="empty">${t.no_events}</div>`:m}
        ${this._endReached?m:d`<div class="sentinel h" data-sentinel="carousel">${this._loadingOlder?d`<div class="spinner small"></div>`:m}</div>`}
      </div>
    `}_renderTile(t,e,s,n=!1){let r=this._event?.id===t.id,l=t.kinds.filter(o=>o!=="motion"||t.kinds.length===1);return d`
      <div class="tile ${r?"sel":""} ${s?"compact":""}" data-id=${t.id} @click=${()=>this._playEvent(t,e)}>
        <upc-thumb .path=${t.thumb}></upc-thumb>
        <div class="tile-top">
          <span class="kinds">
            ${l.map(o=>d`<span class="kicon" style="--c:${U[o]}" title=${this._i18n.kind[o]}><ha-icon icon=${L[o]}></ha-icon></span>`)}
          </span>
        </div>
        <div class="tile-bottom">
          <span class="time">${s?this._time(t.start):this._time(t.start,!0)}</span>
          ${n?d`<span class="cam"><i style="background:${this._api.camera(t.camera)?.color}"></i>${this._camName(t.camera)}</span>`:m}
          <span class="dur">${ee(t.end-t.start)}</span>
        </div>
      </div>
    `}_renderFilters(){let t=this._i18n,e=new Set;for(let r of this._api.events.values())r.kinds.forEach(l=>e.add(l));let s=se.filter(r=>e.has(r)||this._filters.has(r)),n=this._config.cameras.map(r=>typeof r=="string"?r:r.entity);return d`
      <div class="filters">
        ${n.length>1?d`<div class="chips">
              <button class="chip ${this._galleryCam==="all"?"on":""}" @click=${()=>this._galleryCam="all"}>
                <ha-icon icon="mdi:cctv"></ha-icon>${t.all_cameras}
              </button>
              ${n.map(r=>d`<button class="chip ${this._galleryCam===r?"on":""}" @click=${()=>this._galleryCam=r}>
                  <i style="background:${this._api.camera(r)?.color}"></i>${this._camName(r)}
                </button>`)}
            </div>`:m}
        <div class="chips">
          ${s.map(r=>d`<button class="chip kind ${this._filters.has(r)?"on":""}" style="--c:${U[r]}" @click=${()=>this._toggleFilter(r)}>
              <ha-icon icon=${L[r]}></ha-icon>${t.kind[r]}
            </button>`)}
        </div>
      </div>
    `}_renderGallery(){let t=this._i18n,e=this._galleryEvents(),s=[],n="";for(let h of e){let u=y(E(h.start,this._api.tz));u!==n&&(s.push({label:this._dayLabel(h.start),items:[]}),n=u),s[s.length-1].items.push(h)}let[r,l]=this._aspect().split("/").map(h=>parseFloat(h)),o=this._width?Math.max(420,this._width*l/r+150):520,p=this._galleryCam==="all"&&this._config.cameras.length>1,c=this._api.truncatedDays.size>0;return d`
      <div class="gallery" style="height:${o}px">
        ${this._renderFilters()}
        ${c?d`<div class="warn small">${t.truncated}</div>`:m}
        ${s.map(h=>d`
            <div class="day-head">${h.label}<span>${h.items.length}</span></div>
            <div class="grid">${h.items.map(u=>this._renderTile(u,e,!1,p))}</div>
          `)}
        ${this._ready&&!e.length&&!this._loadingOlder?d`<div class="empty big">${t.no_events}</div>`:m}
        ${this._endReached?d`<div class="end">${t.end_reached}</div>`:d`<div class="sentinel" data-sentinel="gallery">
              ${this._loadingOlder||!this._ready?d`<div class="spinner small"></div>`:d`<button class="more" @click=${()=>this._loadOlder()}>${t.load_more}</button>`}
            </div>`}
      </div>
    `}_renderTimeline(t){let e=(t?this._api.cameras:this._api.cameras.filter(r=>r.entity===this._camera)).map(r=>({id:r.entity,name:r.name,color:r.color}));e.length||e.push({id:this._camera,name:this._camName(this._camera),color:"#888"});let s=new Set(e.map(r=>r.id)),n=this._api.sortedEvents(r=>s.has(r.camera)&&this._passesFilter(r));return d`
      <upc-timeline
        class=${t?"full":"mini"}
        .rows=${e}
        .events=${n}
        .start=${this._tlStart}
        .span=${this._tlSpan}
        .playhead=${this._playhead}
        .selected=${this._event?.id??null}
        .tz=${this._hass?.locale?.time_zone==="server"?this._hass.config.time_zone:void 0}
        .i18n=${this._i18n}
        .previewFn=${this._previewFn}
        ?compact=${!t}
        @range-changed=${this._onRangeChanged}
        @event-click=${r=>this._playEvent(r.detail.event,n)}
        @seek=${r=>this._playRecording(r.detail.camera,r.detail.time)}
      ></upc-timeline>
    `}};it.properties={_config:{state:!0},_media:{state:!0},_layout:{state:!0},_camera:{state:!0},_event:{state:!0},_rec:{state:!0},_videoSrc:{state:!0},_videoError:{state:!0},_playhead:{state:!0},_filters:{state:!0},_galleryCam:{state:!0},_ready:{state:!0},_error:{state:!0},_ver:{state:!0},_camMenu:{state:!0},_loadingOlder:{state:!0},_endReached:{state:!0},_width:{state:!0},_dlProgress:{state:!0},_recPaused:{state:!0},_rate:{state:!0}},it.styles=re;customElements.get("unifi-protect-card")||customElements.define("unifi-protect-card",it);window.customCards=window.customCards||[];window.customCards.push({type:"unifi-protect-card",name:"UniFi Protect Card",description:"Browse UniFi Protect events, recordings and timeline (Frigate-card style).",preview:!1,documentationURL:"https://github.com/your-github/unifi-protect-card"});export{it as UnifiProtectCard};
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
