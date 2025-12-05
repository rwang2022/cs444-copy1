
const [ W1, H1 ] = [ 800, 800 ];

const [ W, H ] = [ 1200, 1200 ];

const ACTIVITIES = {
  user: {
    x: 100,
    label: '      User\n(resource owner)',
  },
  client: {
    x: 350,
    label: 'Photo Printing Service\n      (client)',
  },
  auth: {
    x: 600,
    label: 'Authorization\n   Server',
  },
  resource: {
    x: 850,
    label: 'Photo Storage Service\n  (Resource Server)'
  },
};
      

function grid(ctx) {
  for (let i = 0; i < 10; i++) {
    const hLine = ctx.line(0, i*100, '100%', i*100);
    hLine.stroke({ width: 0.2, color: '#000', dasharray: '10,10' });
    const vLine = ctx.line(i*100, 0, i*100, '100%');
    vLine.stroke({ width: 0.2, color: '#000', dasharray: '10,10' });
  }
}


function activityLines(ctx) {
  for (const a of Object.values(ACTIVITIES)) {
    const line = ctx.line(a.x, 100, a.x, '100%');
    line.stroke({ width: 4, color: '#000',});
    const text = ctx.text(a.label);
    text.font({size: 25, weight: 'bold'});
    text.node.setAttribute('text-anchor', 'middle');
    text.cx(a.x); text.cy(70);
  }
}

function horizArrow(ctx, x0, x1, y, label, id) {
  const group = ctx.group();
  group.id(id); group.addClass('transition');
  const line = group.line(x0, y, x1, y);
  line.stroke({width: 2, color: '#000',});
  const sign = x1 > x0 ? -1 : +1;
  const hlen = 10;
  const hx = x1 + hlen*sign;
  group.line(x1, y, hx, y + hlen).stroke({width: 2, color: '#000',});
  group.line(x1, y, hx, y - hlen).stroke({width: 2, color: '#000',});  
  const tx = x0 + (x1 - x0)/2;
  const text = group.text(label);
  text.node.setAttribute('text-anchor', 'middle');
  text.cx(tx); text.y(y + 5);
}

function selfArrow(ctx, x0, y0, label, id) {
  const [dx, dy, hlen] = [75, 100, 10 ];
  const group = ctx.group();
  group.id(id); group.addClass('transition');  
  const path = group.path(`M${x0} ${y0}h${dx}v${dy}h${-dx}`)
    .fill('none')
    .stroke({width: 2, color: '#000'});
    const [hx, hy] = [x0 + hlen, y0 + dy ];
  group.line(x0, hy, hx, hy + hlen).stroke({width: 2, color: '#000',});
  group.line(x0, hy, hx, hy - hlen).stroke({width: 2, color: '#000',});  
  const [tx, ty] = [x0 + dx, y0 + dy/2];
  const text = group.text(label);
  text.x(tx + 10); text.cy(ty);
}

const DESCRS = {
  init: 'Initial Request',
};
  
function interactions(ctx) {
  const { user, client, auth, resource } = ACTIVITIES;
  horizArrow(ctx, user.x, client.x, 150, 'Print photos', 'init');
  selfArrow(ctx, client.x, 200, 'Generate secret S\nand H = hash(S)', 'pkce1');
  horizArrow(ctx, client.x, user.x, 350,
	     'Send Redirect with H and ClientId', 'send-redir1');
  horizArrow(ctx, user.x, auth.x, 400,
	     'Redirect to Login with H and ClientId', 'redir1');
  horizArrow(ctx, auth.x, user.x, 450,
	     'Login Form and Request Permissions', 'req-auth');
  horizArrow(ctx, user.x, auth.x, 500, 'Login and Allow Access', 'allow');
  horizArrow(ctx, auth.x, user.x, 550,
	     'Send Redirect with Authorization Code C', 'send-redir2');
  horizArrow(ctx, user.x, client.x, 600, 'Redirect with C', 'redir2');
  horizArrow(ctx, client.x, auth.x, 650,
	     'Request Access Token\n(S + C + possible client secret)',
	    'req-access-tok');
  selfArrow(ctx, auth.x, 700, 'Validate\nH == hash(S)', 'pkce2');
  horizArrow(ctx, auth.x, client.x, 850, 'Return Access Token T', 'access-tok');
  horizArrow(ctx, client.x, resource.x, 900, 'Request Photos using T',
	     'req-photos');
  selfArrow(ctx, resource.x, 950, 'Validate access token T', 'validate-access');
  horizArrow(ctx, resource.x, client.x, 1100, 'Return Photos for Printing',
	    'print');
}


function setup() {
  const ctx = SVG()
   .addTo('#oauth2-flow')
   .size(W1, H1).viewbox(0, 0, W, H);
  //grid(ctx);
  activityLines(ctx);
  interactions(ctx);
  const descr = document.querySelector('#descr');
  document.querySelectorAll('.transition').forEach(el => {
    const id = el.getAttribute('id');
    const content = document.querySelector(`#${id}-popup`);
    el.addEventListener('mouseenter', (ev) => {
      const { pageX, pageY } = ev;
      content.style.top = `${pageY}px`; content.style.left = `${pageX}px`;
      content.classList.add('show');
    });
    el.addEventListener('mouseout', () => content.classList.remove('show'));
  });
  //const rect = draw.rect(1, 0.5).attr({ fill: '#f06' });
}

document.addEventListener('DOMContentLoaded', setup);

/** Return a DOM element <tag ...attrs>...kids</tag> */
function makeElement(tag, attrs={}, ...kids) {
  const element = document.createElement(tag);
  Object.entries(attrs).forEach(([k, v]) => element.setAttribute(k, v));
  element.append(...kids);
  return element;
}

  
