/**
 * Decorative illustrations for the homepage Services stack, keyed by service
 * category slug. Static, site-authored SVG markup (viewBox 0 0 480 280),
 * coloured by the panel's --a, --as and --ad. Classes: .w white, .l light,
 * .ink dark, .mut muted, .ac accent, .as soft accent, .ad deep accent,
 * .am faded accent, .sh shadow, .fl floating.
 */
const web = `<g>
<g class="sh"><rect x="62" y="30" width="348" height="212" rx="14" class="w"/></g>
<path d="M62 44a14 14 0 0 1 14-14h320a14 14 0 0 1 14 14v22H62z" class="l"/>
<circle cx="80" cy="48" r="4" fill="#FF7A7A"/><circle cx="94" cy="48" r="4" fill="#FFC857"/><circle cx="108" cy="48" r="4" fill="#5FD39A"/>
<rect x="150" y="41" width="170" height="14" rx="7" class="w"/>
<path d="M62 66h64v162a14 14 0 0 1-14 14H76a14 14 0 0 1-14-14z" class="as"/>
<rect x="76" y="82" width="36" height="8" rx="4" class="ac"/>
<rect x="76" y="102" width="30" height="6" rx="3" class="mut"/><rect x="76" y="118" width="34" height="6" rx="3" class="mut"/><rect x="76" y="134" width="26" height="6" rx="3" class="mut"/>
<rect x="138" y="78" width="82" height="46" rx="10" class="l"/><rect x="148" y="88" width="28" height="5" rx="2.5" class="mut"/><rect x="148" y="102" width="46" height="9" rx="4.5" class="ac"/>
<rect x="226" y="78" width="82" height="46" rx="10" class="l"/><rect x="236" y="88" width="28" height="5" rx="2.5" class="mut"/><rect x="236" y="102" width="40" height="9" rx="4.5" class="ink"/>
<rect x="314" y="78" width="88" height="46" rx="10" class="l"/><rect x="324" y="88" width="28" height="5" rx="2.5" class="mut"/><rect x="324" y="102" width="52" height="9" rx="4.5" class="ink"/>
<rect x="138" y="134" width="170" height="96" rx="10" class="l"/>
<rect x="150" y="144" width="44" height="5" rx="2.5" class="mut"/>
<rect x="150" y="194" width="14" height="26" rx="4" class="am"/><rect x="172" y="180" width="14" height="40" rx="4" class="am"/><rect x="194" y="188" width="14" height="32" rx="4" class="am"/><rect x="216" y="166" width="14" height="54" rx="4" class="am"/><rect x="238" y="182" width="14" height="38" rx="4" class="am"/><rect x="260" y="156" width="14" height="64" rx="4" class="am"/><rect x="282" y="174" width="14" height="46" rx="4" class="ac"/>
<rect x="316" y="134" width="86" height="96" rx="10" class="l"/>
<circle cx="359" cy="172" r="20" fill="none" stroke="#DADDF0" stroke-width="9"/>
<circle cx="359" cy="172" r="20" fill="none" stroke="var(--a)" stroke-width="9" stroke-dasharray="78 48" stroke-linecap="round" transform="rotate(-90 359 172)"/>
<circle cx="330" cy="206" r="3.5" class="ac"/><rect x="338" y="204" width="34" height="4" rx="2" class="mut"/>
<circle cx="330" cy="218" r="3.5" fill="#DADDF0"/><rect x="338" y="216" width="26" height="4" rx="2" class="mut"/>
</g>
<g class="sh fl">
<rect x="16" y="170" width="132" height="44" rx="14" class="w"/>
<circle cx="38" cy="192" r="11" fill="#12B981"/><path d="M33 192l4 4 8-8" fill="none" stroke="#fff" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"/>
<text x="56" y="188" font-size="12" font-weight="600" class="ink">Booking</text><text x="56" y="203" font-size="10.5" fill="#8A8FB0">confirmed</text>
</g>
<g class="sh fl fl2">
<rect x="372" y="14" width="92" height="38" rx="12" class="w"/>
<path d="M388 39l6-8 6 8" fill="none" stroke="var(--a)" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>
<text x="408" y="38" font-size="14" font-weight="600" class="ink">+24%</text>
</g>`

const fullStack = `<g>
<g stroke="var(--a)" stroke-width="2" stroke-dasharray="3 5" stroke-linecap="round" fill="none"><path d="M188 84v24M188 172v24"/><path d="M348 52h18M348 140h18M348 228h18"/></g>
<g>
<g class="sh"><rect x="28" y="20" width="320" height="64" rx="16" class="w"/></g>
<rect x="44" y="32" width="40" height="40" rx="11" class="ac"/>
<rect x="53" y="43" width="22" height="18" rx="4" fill="none" stroke="#fff" stroke-width="2"/><path d="M53 49h22" stroke="#fff" stroke-width="2"/>
<text x="98" y="46" font-size="15" font-weight="600" class="ink">Front-end</text>
<rect x="98" y="54" width="44" height="18" rx="9" class="as"/><text x="120" y="66.5" text-anchor="middle" font-size="10" font-weight="500" class="ad">React</text>
<rect x="148" y="54" width="52" height="18" rx="9" class="as"/><text x="174" y="66.5" text-anchor="middle" font-size="10" font-weight="500" class="ad">Next.js</text>
<rect x="206" y="54" width="64" height="18" rx="9" class="as"/><text x="238" y="66.5" text-anchor="middle" font-size="10" font-weight="500" class="ad">TypeScript</text>
</g>
<g transform="translate(0 88)">
<g class="sh"><rect x="28" y="20" width="320" height="64" rx="16" class="w"/></g>
<rect x="44" y="32" width="40" height="40" rx="11" class="ac"/>
<text x="64" y="58" text-anchor="middle" font-size="17" font-weight="700" fill="#fff">{ }</text>
<text x="98" y="46" font-size="15" font-weight="600" class="ink">Back-end and API</text>
<rect x="98" y="54" width="52" height="18" rx="9" class="as"/><text x="124" y="66.5" text-anchor="middle" font-size="10" font-weight="500" class="ad">Node.js</text>
<rect x="156" y="54" width="40" height="18" rx="9" class="as"/><text x="176" y="66.5" text-anchor="middle" font-size="10" font-weight="500" class="ad">REST</text>
<rect x="202" y="54" width="58" height="18" rx="9" class="as"/><text x="231" y="66.5" text-anchor="middle" font-size="10" font-weight="500" class="ad">GraphQL</text>
</g>
<g transform="translate(0 176)">
<g class="sh"><rect x="28" y="20" width="320" height="64" rx="16" class="w"/></g>
<rect x="44" y="32" width="40" height="40" rx="11" class="ac"/>
<ellipse cx="64" cy="44" rx="10" ry="4" fill="none" stroke="#fff" stroke-width="2"/>
<path d="M54 44v14c0 2.4 4.5 4.4 10 4.4s10-2 10-4.4V44M54 51c0 2.4 4.5 4.4 10 4.4s10-2 10-4.4" fill="none" stroke="#fff" stroke-width="2"/>
<text x="98" y="46" font-size="15" font-weight="600" class="ink">Database</text>
<rect x="98" y="54" width="56" height="18" rx="9" class="as"/><text x="126" y="66.5" text-anchor="middle" font-size="10" font-weight="500" class="ad">Postgres</text>
<rect x="160" y="54" width="60" height="18" rx="9" class="as"/><text x="190" y="66.5" text-anchor="middle" font-size="10" font-weight="500" class="ad">MongoDB</text>
<rect x="226" y="54" width="44" height="18" rx="9" class="as"/><text x="248" y="66.5" text-anchor="middle" font-size="10" font-weight="500" class="ad">Redis</text>
</g>
<g class="sh"><rect x="366" y="20" width="90" height="240" rx="20" class="ac"/></g>
<path transform="translate(391 46)" d="M12 30a10 10 0 0 1-1-20 14 14 0 0 1 26-3 12 12 0 0 1 4 23z" fill="#fff"/>
<text x="411" y="106" text-anchor="middle" font-size="14" font-weight="600" fill="#fff">Cloud</text>
<g fill="#fff"><rect x="378" y="126" width="66" height="22" rx="11" opacity=".2"/><rect x="378" y="156" width="66" height="22" rx="11" opacity=".2"/><rect x="378" y="186" width="66" height="22" rx="11" opacity=".2"/><rect x="378" y="216" width="66" height="22" rx="11" opacity=".2"/></g>
<g fill="#fff" font-size="11" font-weight="500" text-anchor="middle"><text x="411" y="141">AWS</text><text x="411" y="171">Docker</text><text x="411" y="201">CI/CD</text><text x="411" y="231">Scaling</text></g>
</g>`

const saas = `<g>
<g class="sh"><rect x="28" y="30" width="292" height="216" rx="18" class="w"/></g>
<text x="46" y="57" font-size="11.5" fill="#8A8FB0">Monthly revenue</text>
<text x="46" y="86" font-size="27" font-weight="600" class="ink">$48.2K</text>
<rect x="248" y="58" width="56" height="22" rx="11" fill="#DDF7EA"/><text x="276" y="73.5" text-anchor="middle" font-size="11.5" font-weight="600" fill="#0B7A52">+18%</text>
<g stroke="#EEF0F8" stroke-width="1.5"><path d="M46 130h256M46 160h256M46 190h256"/></g>
<path d="M46 222h256" stroke="#E3E5F4" stroke-width="1.5"/>
<path d="M46 208C64 206 70 198 84 198S108 188 120 186S146 192 158 190S182 168 196 160S218 152 236 146S272 118 296 106L296 222L46 222Z" fill="var(--a)" opacity=".14"/>
<path d="M296 106V222" stroke="var(--a)" stroke-width="1.5" stroke-dasharray="3 4" opacity=".4"/>
<path d="M46 208C64 206 70 198 84 198S108 188 120 186S146 192 158 190S182 168 196 160S218 152 236 146S272 118 296 106" fill="none" stroke="var(--a)" stroke-width="3.5" stroke-linecap="round"/>
<circle cx="296" cy="106" r="6.5" fill="#fff" stroke="var(--a)" stroke-width="3.5"/>
</g>
<g class="sh fl">
<rect x="304" y="44" width="152" height="100" rx="16" class="w"/>
<rect x="318" y="58" width="54" height="18" rx="9" class="as"/><text x="345" y="70.5" text-anchor="middle" font-size="10.5" font-weight="600" class="ad">Pro plan</text>
<text x="318" y="108" font-size="29" font-weight="600" class="ink">$49</text><text x="368" y="108" font-size="11.5" fill="#8A8FB0">/month</text>
<rect x="318" y="116" width="124" height="20" rx="10" class="ac"/><text x="380" y="130" text-anchor="middle" font-size="11" font-weight="600" fill="#fff">Subscribe</text>
</g>
<g class="sh fl fl2">
<rect x="304" y="158" width="152" height="88" rx="16" class="w"/>
<text x="318" y="181" font-size="11.5" fill="#8A8FB0">Workspaces</text>
<g stroke="#fff" stroke-width="2.5"><circle cx="330" cy="206" r="12" class="ac"/><circle cx="348" cy="206" r="12" fill="#FFB020"/><circle cx="366" cy="206" r="12" fill="#12B981"/><circle cx="384" cy="206" r="12" fill="#E0449B"/><circle cx="402" cy="206" r="12" class="l"/></g>
<text x="402" y="210" text-anchor="middle" font-size="10" font-weight="600" class="ink">+12</text>
<text x="318" y="235" font-size="10.5" fill="#8A8FB0">Isolated data per tenant</text>
</g>`

const mobile = `<g>
<g class="sh"><rect x="212" y="40" width="116" height="234" rx="26" fill="#1A1C3D"/></g>
<rect x="218" y="46" width="104" height="222" rx="20" class="w"/>
<rect x="230" y="60" width="46" height="7" rx="3.5" class="mut"/>
<rect x="228" y="76" width="84" height="72" rx="12" class="as"/>
<circle cx="270" cy="112" r="20" fill="none" stroke="#fff" stroke-width="9"/>
<circle cx="270" cy="112" r="20" fill="none" stroke="var(--a)" stroke-width="9" stroke-dasharray="76 50" stroke-linecap="round" transform="rotate(-90 270 112)"/>
<rect x="228" y="158" width="84" height="34" rx="10" class="l"/><circle cx="244" cy="175" r="8" class="am"/><rect x="258" y="167" width="40" height="5" rx="2.5" class="ink"/><rect x="258" y="178" width="26" height="4" rx="2" class="mut"/>
<rect x="228" y="198" width="84" height="34" rx="10" class="l"/><circle cx="244" cy="215" r="8" fill="#FFB020" opacity=".7"/><rect x="258" y="207" width="36" height="5" rx="2.5" class="ink"/><rect x="258" y="218" width="24" height="4" rx="2" class="mut"/>
<rect x="228" y="240" width="84" height="16" rx="8" class="l"/>
<g class="sh"><rect x="124" y="18" width="120" height="238" rx="26" fill="#1A1C3D"/></g>
<rect x="130" y="24" width="108" height="226" rx="20" class="w"/>
<rect x="166" y="30" width="36" height="8" rx="4" fill="#1A1C3D"/>
<rect x="138" y="46" width="92" height="64" rx="14" class="ac"/>
<rect x="148" y="58" width="36" height="6" rx="3" fill="#fff" opacity=".7"/><rect x="148" y="72" width="58" height="12" rx="6" fill="#fff"/><rect x="148" y="92" width="30" height="8" rx="4" fill="#fff" opacity=".5"/>
<rect x="138" y="118" width="92" height="32" rx="10" class="l"/><circle cx="154" cy="134" r="8" class="ac"/><rect x="168" y="127" width="40" height="5" rx="2.5" class="ink"/><rect x="168" y="137" width="28" height="4" rx="2" class="mut"/>
<rect x="138" y="156" width="92" height="32" rx="10" class="l"/><circle cx="154" cy="172" r="8" fill="#FFB020"/><rect x="168" y="165" width="36" height="5" rx="2.5" class="ink"/><rect x="168" y="175" width="26" height="4" rx="2" class="mut"/>
<rect x="138" y="194" width="92" height="32" rx="10" class="l"/><circle cx="154" cy="210" r="8" fill="#12B981"/><rect x="168" y="203" width="42" height="5" rx="2.5" class="ink"/><rect x="168" y="213" width="24" height="4" rx="2" class="mut"/>
<rect x="138" y="230" width="92" height="14" rx="7" class="l"/><circle cx="152" cy="237" r="3.5" class="ac"/><circle cx="172" cy="237" r="3.5" class="mut"/><circle cx="192" cy="237" r="3.5" class="mut"/><circle cx="212" cy="237" r="3.5" class="mut"/>
</g>
<g class="sh fl"><circle cx="62" cy="92" r="30" class="w"/><text x="62" y="98" text-anchor="middle" font-size="16" font-weight="700" class="ac">iOS</text></g>
<g class="sh fl fl2"><circle cx="420" cy="116" r="35" class="w"/><text x="420" y="121" text-anchor="middle" font-size="12.5" font-weight="700" class="ac">Android</text></g>
<g class="sh fl fl2"><rect x="20" y="192" width="98" height="36" rx="18" class="w"/><circle cx="40" cy="210" r="9" fill="#12B981"/><path d="M35.5 210l3.5 3.5 6-6.5" fill="none" stroke="#fff" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/><text x="56" y="214.5" font-size="12" font-weight="600" class="ink">Published</text></g>
<g class="sh fl"><rect x="352" y="196" width="104" height="36" rx="18" class="w"/><circle cx="372" cy="214" r="9" class="ac"/><path d="M372 208.5a4.5 4.5 0 0 1 4.5 4.5v2.5l1.5 2h-12l1.5-2V213a4.5 4.5 0 0 1 4.5-4.5z" fill="#fff"/><text x="388" y="218.5" font-size="12" font-weight="600" class="ink">Push alerts</text></g>`

const desktop = `<g>
<path d="M178 202h24l4 28h-32z" fill="#2A2D5C"/><rect x="152" y="230" width="76" height="8" rx="4" fill="#2A2D5C"/>
<g class="sh"><rect x="44" y="26" width="292" height="176" rx="16" fill="#1A1C3D"/></g>
<rect x="52" y="34" width="276" height="160" rx="10" class="w"/>
<path d="M52 44a10 10 0 0 1 10-10h256a10 10 0 0 1 10 10v12H52z" class="l"/>
<circle cx="66" cy="45" r="3.5" fill="#FF7A7A"/><circle cx="78" cy="45" r="3.5" fill="#FFC857"/><circle cx="90" cy="45" r="3.5" fill="#5FD39A"/>
<path d="M52 56h58v128a10 10 0 0 1-10 10H62a10 10 0 0 1-10-10z" class="as"/>
<rect x="62" y="68" width="38" height="8" rx="4" class="ac"/><rect x="62" y="86" width="32" height="6" rx="3" class="mut"/><rect x="62" y="100" width="36" height="6" rx="3" class="mut"/><rect x="62" y="114" width="28" height="6" rx="3" class="mut"/>
<rect x="122" y="66" width="194" height="20" rx="6" class="l"/><rect x="130" y="73" width="36" height="6" rx="3" class="mut"/><rect x="196" y="73" width="28" height="6" rx="3" class="mut"/><rect x="262" y="73" width="30" height="6" rx="3" class="mut"/>
<rect x="130" y="98" width="52" height="6" rx="3" class="ink"/><rect x="196" y="98" width="36" height="6" rx="3" class="mut"/><rect x="262" y="94" width="46" height="14" rx="7" fill="#DDF7EA"/>
<rect x="130" y="122" width="44" height="6" rx="3" class="ink"/><rect x="196" y="122" width="30" height="6" rx="3" class="mut"/><rect x="262" y="118" width="46" height="14" rx="7" class="as"/>
<rect x="130" y="146" width="56" height="6" rx="3" class="ink"/><rect x="196" y="146" width="40" height="6" rx="3" class="mut"/><rect x="262" y="142" width="46" height="14" rx="7" fill="#DDF7EA"/>
<rect x="130" y="170" width="48" height="6" rx="3" class="ink"/><rect x="196" y="170" width="34" height="6" rx="3" class="mut"/><rect x="262" y="166" width="46" height="14" rx="7" class="as"/>
<g stroke="var(--a)" stroke-width="2" stroke-dasharray="3 5" stroke-linecap="round" fill="none"><path d="M336 100C354 100 358 74 378 68"/><path d="M408 92v12"/></g>
<rect x="382" y="104" width="52" height="96" rx="4" class="w"/>
<rect x="390" y="114" width="36" height="4" rx="2" class="mut"/><rect x="390" y="124" width="24" height="4" rx="2" class="mut"/><rect x="390" y="134" width="30" height="4" rx="2" class="mut"/>
<g fill="#1A1C3D"><rect x="390" y="146" width="2" height="22"/><rect x="394" y="146" width="1.5" height="22"/><rect x="398" y="146" width="3" height="22"/><rect x="404" y="146" width="1.5" height="22"/><rect x="408" y="146" width="2.5" height="22"/><rect x="413" y="146" width="1.5" height="22"/><rect x="417" y="146" width="3" height="22"/><rect x="423" y="146" width="2" height="22"/></g>
<g class="sh"><rect x="360" y="178" width="96" height="58" rx="12" fill="#1A1C3D"/></g>
<rect x="372" y="190" width="72" height="6" rx="3" fill="#3A3E75"/><rect x="372" y="210" width="26" height="10" rx="5" fill="#3A3E75"/><circle cx="436" cy="215" r="4.5" fill="#12D98C"/>
</g>
<g class="sh fl"><circle cx="408" cy="62" r="30" class="w"/>
<g transform="translate(408 62)" fill="none" stroke="var(--a)" stroke-width="3.2" stroke-linecap="round"><path d="M-11 -3A11 11 0 0 1 8 -8"/><path d="M11 3A11 11 0 0 1 -8 8"/></g>
<path d="M6 -15L14 -8L4 -5Z" transform="translate(408 62)" class="ac"/><path d="M-6 15L-14 8L-4 5Z" transform="translate(408 62)" class="ac"/>
</g>
<g class="sh fl fl2"><rect x="18" y="210" width="120" height="32" rx="16" class="w"/><circle cx="37" cy="226" r="5.5" fill="#12B981"/><text x="49" y="230" font-size="12" font-weight="600" class="ink">Works offline</text></g>`

const aiAgent = `<g>
<g stroke="var(--a)" stroke-width="2" stroke-dasharray="3 5" stroke-linecap="round" fill="none"><path d="M302 100C318 100 318 70 334 70"/><path d="M302 138H334"/><path d="M302 176C318 176 318 206 334 206"/></g>
<g class="sh"><rect x="32" y="28" width="270" height="224" rx="18" class="w"/></g>
<circle cx="58" cy="54" r="14" class="ac"/><path d="M58 44L61 51L68 54L61 57L58 64L55 57L48 54L55 51Z" fill="#fff"/>
<text x="80" y="53" font-size="13" font-weight="600" class="ink">Support assistant</text>
<circle cx="84" cy="64" r="3" fill="#12B981"/><text x="91" y="67.5" font-size="10.5" fill="#8A8FB0">Online</text>
<path d="M32 78H302" stroke="#EEF0F8" stroke-width="1.5"/>
<rect x="150" y="90" width="136" height="30" rx="14" fill="#1A1C3D"/><text x="162" y="109" font-size="12" fill="#fff">Where is my order?</text>
<rect x="48" y="130" width="190" height="52" rx="14" class="as"/>
<text x="60" y="151" font-size="12" font-weight="600" class="ad">Your order shipped today.</text>
<text x="60" y="168" font-size="11.5" class="ad">Estimated delivery: Friday.</text>
<rect x="48" y="190" width="116" height="20" rx="10" fill="none" stroke="var(--a)" stroke-width="1.3"/><text x="106" y="204" text-anchor="middle" font-size="10.5" font-weight="500" class="ad">Source: Orders DB</text>
<rect x="46" y="216" width="206" height="24" rx="12" class="l"/><text x="58" y="232" font-size="11.5" fill="#9CA1C0">Ask anything…</text>
<circle cx="274" cy="228" r="12" class="ac"/><path d="M268 228h12M275 222l5 6-5 6" fill="none" stroke="#fff" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
<g class="ac"><circle cx="302" cy="100" r="4"/><circle cx="302" cy="138" r="4"/><circle cx="302" cy="176" r="4"/></g>
</g>
<g class="sh fl">
<rect x="334" y="44" width="124" height="52" rx="14" class="w"/><rect x="346" y="58" width="28" height="28" rx="8" class="as"/>
<circle cx="360" cy="66" r="4" class="ac"/><path d="M352 80a8 6 0 0 1 16 0z" class="ac"/>
<text x="384" y="66" font-size="13" font-weight="600" class="ink">CRM</text><text x="384" y="81" font-size="10.5" fill="#8A8FB0">Saves leads</text>
</g>
<g class="sh fl fl2">
<rect x="334" y="112" width="124" height="52" rx="14" class="w"/><rect x="346" y="126" width="28" height="28" rx="8" class="as"/>
<rect x="353" y="130" width="14" height="20" rx="3" class="ac"/><path d="M356 137h8M356 143h6" stroke="#fff" stroke-width="2" stroke-linecap="round"/>
<text x="384" y="134" font-size="13" font-weight="600" class="ink">Docs</text><text x="384" y="149" font-size="10.5" fill="#8A8FB0">RAG sources</text>
</g>
<g class="sh fl">
<rect x="334" y="180" width="124" height="52" rx="14" class="w"/><rect x="346" y="194" width="28" height="28" rx="8" class="as"/>
<path d="M352 210a8 8 0 0 1 16 0" fill="none" stroke="var(--a)" stroke-width="2.6" stroke-linecap="round"/><rect x="350" y="209" width="4" height="8" rx="2" class="ac"/><rect x="366" y="209" width="4" height="8" rx="2" class="ac"/>
<text x="384" y="202" font-size="13" font-weight="600" class="ink">Human</text><text x="384" y="217" font-size="10.5" fill="#8A8FB0">Handoff</text>
</g>`

export const serviceArt: Readonly<Record<string, string>> = {
  "web-application-development": web,
  "full-stack-development": fullStack,
  "saas-development": saas,
  "mobile-app-development": mobile,
  "desktop-application-development": desktop,
  "ai-agent-and-chatbot-development": aiAgent,
}

/** For a featured category without its own illustration. */
export const fallbackServiceArt = web
