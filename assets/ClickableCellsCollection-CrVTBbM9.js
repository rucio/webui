import{n as e}from"./rolldown-runtime-Bjp52BOI.js";import{t}from"./jsx-runtime-CndCZlyt.js";import{n,t as r}from"./utils-DIvWIhxb.js";import{ct as i,v as a}from"./index.esm-CsSCyxdX.js";var o,s;function c(){return(c=e((()=>{o=t(),i(),n(),s=e=>{let t=()=>{window.open(e.href,`_blank`,`noopener,noreferrer`)};return(0,o.jsxs)(`div`,{className:r(`flex items-center cursor-pointer`,e.className),onClick:t,onKeyDown:e=>{(e.key===`Enter`||e.key===` `)&&(e.preventDefault(),t())},role:`button`,tabIndex:0,children:[(0,o.jsx)(a,{className:`shrink-0 text-lg mr-1 text-neutral-900 dark:text-neutral-100`}),e.children]})},s.__docgenInfo={description:`Component which may be used as an AG Grid cell renderer.
It creates a clickable component which opens the specified URL in a new browser tab.
@param {string} props.href specified URL which opens after clicking the component.
@param {React.ReactNode} props.children the content displayed inside the clickable component.
@param {string} props.className optional additional styling of the component.
@returns Clickable component.`,methods:[],displayName:`ClickableCell`,props:{href:{required:!0,tsType:{name:`string`},description:``},children:{required:!0,tsType:{name:`ReactReactNode`,raw:`React.ReactNode`},description:``},className:{required:!1,tsType:{name:`string`},description:``}}}})))()}var l,u,d,f,p,m,h,g;function _(){return(_=e((()=>{l=t(),c(),u=e=>e.value?(0,l.jsx)(s,{href:`/rse/${encodeURIComponent(e.value)}`,className:e.className,children:e.value}):null,d=e=>{if(!e.value)return null;let t=/^([A-Z0-9]+([_-][A-Z0-9]+)*)$/.test(e.value)?`/rse/${encodeURIComponent(e.value)}`:`/rses?expression=${encodeURIComponent(e.value)}&autoSearch=true`;return(0,l.jsx)(s,{href:t,className:e.className,children:e.value})},f=e=>{let{scope:t,name:n}=e.value;return!t||!n?null:(0,l.jsxs)(s,{href:`/did/${encodeURIComponent(t)}/${encodeURIComponent(n)}`,className:e.className,children:[t,`:`,n]})},p=e=>e.value?(0,l.jsx)(s,{href:`/rule/${e.value}`,className:e.className,children:e.value}):null,m=e=>`/account/${encodeURIComponent(e)}`,h=e=>e.value?(0,l.jsx)(s,{href:m(e.value),className:e.className,children:e.value}):null,g=e=>!e.value||!e.account?null:(0,l.jsx)(s,{href:`/subscription/${encodeURIComponent(e.account)}/${encodeURIComponent(e.value)}`,className:e.className,children:e.value}),u.__docgenInfo={description:`Creates a clickable component for RSE which redirects to its own page.

@param {string} props.value name of the RSE.

@param {string} [props.className] optional parameter for styling the component.

@returns Clickable component for RSE or \`null\` if name of the RSE is nullable.`,methods:[],displayName:`ClickableRSECell`,props:{value:{required:!0,tsType:{name:`string`},description:``},className:{required:!1,tsType:{name:`string`},description:``}}},d.__docgenInfo={description:`Creates a clickable component for RSE expression, which checks whether the expression:
* is a single RSE name - then it redirects to RSE's own page,
* is the real expression with operators, wildcards etc. - then it redirects to RSE search panel with already filtered RSEs based on the expression.

@param {string} props.value RSE expression.

@param {string} [props.className] optional parameter for styling the component.

@returns Clickable component for RSE expression or \`null\`if RSE expression is nullable.`,methods:[],displayName:`ClickableRSEExpressionCell`,props:{value:{required:!0,tsType:{name:`string`},description:``},className:{required:!1,tsType:{name:`string`},description:``}}},f.__docgenInfo={description:"Creates a clickable component for DID which redirects to its own page.\n\n@param {{scope: string, name: string}} props.value object consisting of two values: `scope` and `name`, which store DID's scope and name.\n\n@param {string} [props.className] optional parameter for styling the component.\n\n@returns Clickable component for DID or `null` if either `scope` or `name` is nullable.",methods:[],displayName:`ClickableDIDCell`,props:{value:{required:!0,tsType:{name:`signature`,type:`object`,raw:`{ scope: string; name: string }`,signature:{properties:[{key:`scope`,value:{name:`string`,required:!0}},{key:`name`,value:{name:`string`,required:!0}}]}},description:``},className:{required:!1,tsType:{name:`string`},description:``}}},p.__docgenInfo={description:`Creates a clickable component for Rule which redirects to its own page.

@param {string} props.value ID of a rule.

@param {string} [props.className] optional parameter for styling the component.

@returns Clickable component for Rule or \`null\` if rule's ID is nullable.`,methods:[],displayName:`ClickableRuleIdCell`,props:{value:{required:!0,tsType:{name:`string`},description:``},className:{required:!1,tsType:{name:`string`},description:``}}},h.__docgenInfo={description:`Creates a clickable component for an Account which redirects to its own page.

@param {string} props.value name of the account.

@param {string} [props.className] optional parameter for styling the component.

@returns Clickable component for the Account or \`null\` if the name is nullable.`,methods:[],displayName:`ClickableAccountCell`,props:{value:{required:!0,tsType:{name:`string`},description:``},className:{required:!1,tsType:{name:`string`},description:``}}},g.__docgenInfo={description:`Creates a clickable component for Subscription which redirects to its own page.

@param {string} props.value name of the subscription.

@param {string} props.account account to which the subscription belongs.

@param {string} [props.className] optional parameter for styling the component.

@returns Clickable component for the Subscription or \`null\` if either \`name \` or \`account\` is nullable.`,methods:[],displayName:`ClickableSubscriptionCell`,props:{value:{required:!0,tsType:{name:`string`},description:``},account:{required:!0,tsType:{name:`string`},description:``},className:{required:!1,tsType:{name:`string`},description:``}}}})))()}export{p as a,d as i,f as n,g as o,u as r,_ as s,h as t};