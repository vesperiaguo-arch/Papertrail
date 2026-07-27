const pipelineSteps = [['检索', '权威来源与奖项页'], ['精读', '问题、方法与发现'], ['撰写', '卡片与千字正文'], ['制图', '3:4 学术信息图'], ['发布', '账户与可见性确认']];

const venueGroups = [
  ['组合检索', [['CHI + HRI', 'Best Paper / Honorable Mention']]],
  ['人机交互', [['CHI', 'Best Paper / Honorable Mention'], ['CSCW', 'Best Paper / Honorable Mention'], ['UIST', 'Best Paper / Honorable Mention'], ['TOCHI', 'Best Paper Award / Editor’s Choice'], ['IJHCS', 'Best Paper Award / Editor’s Choice']]],
  ['HRI（人与机器人交互）', [['HRI', 'Best Paper / Best Student Paper'], ['RO-MAN', 'Best Paper / Best Interactive Presentation'], ['IROS', 'Best Paper / Best Student Paper'], ['IEEE Transactions on Human-Machine Systems', 'Outstanding Paper Award']]],
  ['HAI（人与AI交互）', [['HAI', 'Best Paper / Honorable Mention'], ['IUI', 'Best Paper / Honorable Mention'], ['AIES', 'Best Paper / Best Student Paper'], ['FAccT', 'Best Paper Award / Distinguished Paper']]],
  ['人工智能', [['NeurIPS', 'Outstanding Paper Award'], ['ICML', 'Outstanding Paper Award'], ['ICLR', 'Outstanding Paper Award'], ['AAAI', 'Outstanding Paper Award / Distinguished Paper'], ['IJCAI', 'Distinguished Paper Award'], ['JMLR', 'Test of Time / Outstanding Paper']]],
  ['设计', [['DIS', 'Best Paper / Honorable Mention'], ['Design Studies', 'Best Paper Award'], ['International Journal of Design', 'Best Paper Award'], ['《装饰》', '年度优秀论文'], ['《设计》', '年度优秀论文']]],
  ['社科', [['ASR', 'Best Article Award'], ['AJS', 'Best Article Award'], ['Organization Science', 'Best Paper Award'], ['《社会学研究》', '年度优秀论文'], ['《新闻与传播研究》', '年度优秀论文'], ['CSSCI 核心期刊', '年度优秀论文 / 编辑推荐']]],
  ['自定义', [['__custom__', '最佳论文 / 编辑推荐类线索']]]
];

const topicPools = [
  ['具身智能中的信任校准', '生成式AI与知识工作', '长期人机关系', '多智能体协作', 'AI辅助科研的可控性', '情感计算的文化差异'],
  ['弱能动性机器人', 'AI代理的责任边界', '社会技术系统公平性', '人机共同创造', '可解释交互', '数字健康中的陪伴技术'],
  ['混合主动式交互', '家庭机器人长期采纳', 'AI素养与认知卸载', '生成式界面', '人类反馈与价值对齐', '具身交互评测']
];

const papers = [
  { id: 'cocoa', venue: 'CHI 2026', title: 'Cocoa: Co-Planning and Co-Execution with AI Agents', authors: 'Yoon et al.', date: '2026-04', status: '已发布', doi: '10.1145/3772318.3791673', note: '越强的 AI，未必越好用', question: '人如何在复杂任务中持续协商与 AI Agent 的分工？', finding: '可重分工的计划—执行机制同时提高可控性与易用性。' },
  { id: 'lovot', venue: 'HRI 2026', title: 'Expensive, Limited, and Still Here', authors: 'Lee et al.', date: '2026-03', status: '已发布', doi: '10.1145/3757279.3785599', note: '弱机器人的悖论', question: '能力有限的社交机器人为什么仍被家庭长期使用？', finding: '可理解的限制进入家庭仪式后，会触发照料与共情循环。' },
  { id: 'mixed', venue: 'CSCW 2025', title: 'Mixed-Initiative Interaction for Human-AI Teams', authors: 'Park et al.', date: '2025-10', status: '待读', doi: '—', note: '—', question: '人机团队应如何动态转移主动权？', finding: '透明的交接规则降低协作中断与责任模糊。' },
  { id: 'domestic', venue: '《软件学报》2025', title: '面向人机协同的智能体交互研究综述', authors: '陈等', date: '2025-08', status: '待读', doi: '—', note: '—', question: '智能体协同研究有哪些稳定的问题谱系？', finding: '协商、边界理解与失败修复构成跨场景共同机制。' }
];

const sampleGraphNodes = [
  { id: 'q-control', paper: 'cocoa', kind: 'question', venue: 'CHI 2026', label: '如何持续协商人机分工？', x: 175, y: 150 },
  { id: 'f-reassign', paper: 'cocoa', kind: 'finding', venue: 'CHI 2026', label: '可重分工提升控制与易用性', x: 445, y: 115 },
  { id: 'q-adopt', paper: 'lovot', kind: 'question', venue: 'HRI 2026', label: '弱能力为何不导致弃用？', x: 205, y: 410 },
  { id: 'f-care', paper: 'lovot', kind: 'finding', venue: 'HRI 2026', label: '限制进入仪式并触发照料', x: 505, y: 390 },
  { id: 'f-repair', paper: 'domestic', kind: 'finding', venue: '软件学报', label: '失败修复是跨场景共同机制', x: 680, y: 240 }
];

const sampleGraphEdges = [
  ['q-control', 'f-reassign', '回答'], ['q-adopt', 'f-care', '回答'], ['f-reassign', 'f-repair', '机制延伸'], ['f-care', 'f-repair', '共同机制'], ['q-control', 'q-adopt', '边界对照']
];

const state = { papers: [...papers], graphNodes: [...sampleGraphNodes], graphEdges: [...sampleGraphEdges], task: null, files: [] };

async function loadUserWorkspace(supabase, userId) {
  const [papersResult, nodesResult, edgesResult] = await Promise.all([
    supabase.from('papers').select('id,title,authors,venue,publication_date,doi,status,research_question,findings,note_body,xhs_url').eq('user_id', userId).order('updated_at', { ascending: false }),
    supabase.from('graph_nodes').select('id,paper_id,kind,label').eq('user_id', userId).order('created_at', { ascending: true }),
    supabase.from('graph_edges').select('source_node_id,target_node_id,relation').eq('user_id', userId).order('created_at', { ascending: true })
  ]);
  const firstError = papersResult.error || nodesResult.error || edgesResult.error;
  if (firstError) {
    toast(`同步失败：${firstError.message}`);
    return;
  }
  state.papers = papersResult.data.map(paper => ({
    id: paper.id,
    venue: paper.venue || '未分类',
    title: paper.title,
    authors: (paper.authors || []).join(', '),
    date: paper.publication_date || '—',
    status: paper.status,
    doi: paper.doi || '—',
    note: paper.note_body ? '已生成' : '—',
    question: paper.research_question || '待提取',
    finding: Array.isArray(paper.findings) ? paper.findings.join('；') : '待提取'
  }));
  state.graphNodes = nodesResult.data.map((node, index) => {
    const paper = state.papers.find(item => item.id === node.paper_id);
    const angle = (Math.PI * 2 * index) / Math.max(nodesResult.data.length, 1);
    const ring = 150 + (index % 2) * 60;
    return {
      id: node.id,
      paper: node.paper_id,
      kind: node.kind,
      venue: paper?.venue || '未分类',
      label: node.label,
      x: 410 + Math.cos(angle) * ring,
      y: 285 + Math.sin(angle) * ring
    };
  });
  state.graphEdges = edgesResult.data.map(edge => [edge.source_node_id, edge.target_node_id, edge.relation]);
  renderLibrary();
  document.querySelector('#syncStatus').textContent = `已同步 ${state.papers.length} 篇`;
}

window.PapertrailApp = { loadUserWorkspace };

function renderPipeline(active = -1) {
  document.querySelector('#pipeline').innerHTML = pipelineSteps.map((step, index) => `<div class="pipe-step ${index < active ? 'done' : ''} ${index === active ? 'running' : ''}"><span>0${index + 1}</span><strong>${step[0]}</strong><small>${step[1]}</small></div>`).join('');
}

function toast(message) {
  const element = document.querySelector('#toast');
  element.textContent = message;
  element.className = 'toast-visible';
  setTimeout(() => { element.className = ''; }, 2800);
}

function switchView(id) {
  document.querySelectorAll('.view').forEach(view => view.classList.toggle('active-view', view.id === id));
  document.querySelectorAll('.nav-item').forEach(item => item.classList.toggle('active', item.dataset.view === id));
  document.querySelector('#pageTitle').textContent = { workspace: '新建论文笔记', library: '阅读清单', graph: '关系图谱' }[id];
  if (id === 'graph') renderGraph();
}

function refreshTopics() {
  const daySeed = Math.floor(Date.now() / 86400000);
  const pool = topicPools[daySeed % topicPools.length];
  const offset = (daySeed + new Date().getHours()) % pool.length;
  const topics = [...pool.slice(offset), ...pool.slice(0, offset)].slice(0, 5);
  document.querySelector('#topicTags').innerHTML = topics.map(topic => `<button type="button" class="topic-tag">${topic}</button>`).join('');
  document.querySelectorAll('.topic-tag').forEach(button => button.addEventListener('click', () => {
    document.querySelector('#topicInput').value = button.textContent;
    document.querySelectorAll('.topic-tag').forEach(tag => tag.classList.toggle('selected', tag === button));
  }));
  document.querySelector('#refreshTopics').title = `最近刷新：${new Date().toLocaleString('zh-CN')}`;
}

function setupVenues() {
  const select = document.querySelector('#venueSelect');
  select.innerHTML = venueGroups.map(([group, venues]) => `<optgroup label="${group}">${venues.map(([name, award]) => `<option value="${name}" data-award="${award}">${name === '__custom__' ? '自定义会议或刊物…' : name}</option>`).join('')}</optgroup>`).join('');
  const names = venueGroups.flatMap(([, venues]) => venues.map(([name]) => name)).filter(name => name !== '__custom__');
  document.querySelector('#venueSuggestions').innerHTML = names.map(name => `<option value="${name}"></option>`).join('');
  updateVenue();
}

function updateVenue() {
  const select = document.querySelector('#venueSelect');
  const isCustom = select.value === '__custom__';
  document.querySelector('#customVenueWrap').classList.toggle('hidden', !isCustom);
  const award = select.selectedOptions[0]?.dataset.award || '最佳论文 / 编辑推荐类线索';
  document.querySelector('#awardLabel').textContent = `仅检索 ${award}`;
}

function setupYears() {
  const current = new Date().getFullYear();
  const options = Array.from({ length: 12 }, (_, index) => current - index).map(year => `<option value="${year}">${year}</option>`).join('');
  ['yearSingle', 'yearFrom', 'yearTo'].forEach(id => { document.querySelector(`#${id}`).innerHTML = options; });
  document.querySelector('#yearFrom').value = String(current - 3);
}

function updateYearMode() {
  const isRange = document.querySelector('#yearMode').value === 'range';
  document.querySelector('#singleYear').classList.toggle('hidden', isRange);
  document.querySelector('#rangeYears').classList.toggle('hidden', !isRange);
}

function getYearSelection() {
  if (document.querySelector('#yearMode').value === 'single') return document.querySelector('#yearSingle').value;
  const from = Number(document.querySelector('#yearFrom').value);
  const to = Number(document.querySelector('#yearTo').value);
  return from <= to ? `${from}-${to}` : null;
}

async function queueWorkflow(kind, input) {
  const context = window.PapertrailContext;
  if (!context) return { preview: true };
  const uploadedFiles = [];
  for (const file of state.files) {
    const cleanName = file.name.replace(/[^a-zA-Z0-9._-]/g, '_');
    const path = `${context.user.id}/${crypto.randomUUID()}-${cleanName}`;
    const { error } = await context.supabase.storage.from('paper-pdfs').upload(path, file, { contentType: 'application/pdf', upsert: false });
    if (error) throw error;
    uploadedFiles.push({ name: file.name, path, size: file.size });
  }
  const { data, error } = await context.supabase.from('workflow_runs').insert({
    user_id: context.user.id,
    mode: kind,
    status: 'queued',
    input: { ...input, files: uploadedFiles }
  }).select('id').single();
  if (error) throw error;
  return { id: data.id, preview: false };
}

async function runTask(kind, count, input) {
  if (state.task) return toast('已有任务正在运行');
  state.task = { kind };
  let index = 0;
  const chip = document.querySelector('#pipelineState');
  chip.textContent = '正在保存任务';
  renderPipeline(0);
  let queued;
  try {
    queued = await queueWorkflow(kind, input);
  } catch (error) {
    state.task = null;
    renderPipeline();
    chip.textContent = '任务创建失败';
    toast(`任务创建失败：${error.message}`);
    return;
  }
  chip.textContent = kind === 'discover' ? '正在检索' : '正在解析论文';
  const timer = setInterval(() => {
    index += 1;
    if (index < pipelineSteps.length) {
      renderPipeline(index);
      chip.textContent = `${pipelineSteps[index][0]}处理中`;
      return;
    }
    clearInterval(timer);
    renderPipeline(pipelineSteps.length);
    chip.textContent = queued.preview ? '预览完成' : '已加入个人任务队列';
    state.task = null;
    toast(queued.preview ? `预览完成：${count} 个论文输入。` : `任务已保存到你的账户：${count} 个论文输入。`);
  }, 650);
}

function handleFiles(event) {
  state.files = [...event.target.files].filter(file => file.type === 'application/pdf' || file.name.toLowerCase().endsWith('.pdf'));
  document.querySelector('#fileSummary').textContent = state.files.length ? `已选择 ${state.files.length} 个 PDF` : '尚未选择文件';
  document.querySelector('#fileList').innerHTML = state.files.map(file => `<span>${file.name}</span>`).join('');
}

function renderLibrary(query = '') {
  const filtered = state.papers.filter(paper => `${paper.title} ${paper.authors} ${paper.venue}`.toLowerCase().includes(query.toLowerCase()));
  document.querySelector('#libraryTable').innerHTML = `<div class="paper-row header"><span>来源</span><span>文献</span><span>日期</span><span>DOI</span><span>状态</span></div>` + filtered.map(paper => `<div class="paper-row"><span class="venue-badge">${paper.venue}</span><div><h3>${paper.title}</h3><p>${paper.authors}</p></div><span>${paper.date}</span><span>${paper.doi}</span><span class="${paper.status === '已发布' ? 'publish-tag' : ''}">${paper.status}</span></div>`).join('');
  document.querySelector('#libraryCount').textContent = state.papers.length;
}

function renderGraph() {
  if (!state.graphNodes.length) {
    document.querySelector('#graphCanvas').innerHTML = '<div class="empty-state"><strong>暂无关系节点</strong><p>精读论文后，研究问题与发现会出现在这里。</p></div>';
    document.querySelector('#paperDetail').innerHTML = '<p class="eyebrow">PERSONAL GRAPH</p><h3>从你的第一篇论文开始</h3><p>图谱只展示当前登录账户的数据。</p>';
    return;
  }
  const nodeById = Object.fromEntries(state.graphNodes.map(node => [node.id, node]));
  const lines = state.graphEdges.map(([from, to, label]) => {
    const a = nodeById[from];
    const b = nodeById[to];
    if (!a || !b) return '';
    return `<line class="edge" x1="${a.x}" y1="${a.y}" x2="${b.x}" y2="${b.y}"/><text class="edge-label" x="${(a.x + b.x) / 2}" y="${(a.y + b.y) / 2 - 8}">${label}</text>`;
  }).join('');
  const nodes = state.graphNodes.map(node => `<g class="node ${node.kind}" data-id="${node.id}" transform="translate(${node.x},${node.y})"><circle r="28"/><text class="venue-node-label" text-anchor="middle" y="4">${node.venue}</text><text class="claim-node-label" text-anchor="middle" y="52">${node.label}</text></g>`).join('');
  document.querySelector('#graphCanvas').innerHTML = `<svg viewBox="0 0 820 570" role="img" aria-label="研究问题与发现关系图谱">${lines}${nodes}</svg>`;
  document.querySelectorAll('.node').forEach(node => node.addEventListener('click', () => showGraphNode(node.dataset.id)));
  showGraphNode(state.graphNodes[0].id);
}

function showGraphNode(id) {
  const node = state.graphNodes.find(item => item.id === id);
  const paper = state.papers.find(item => item.id === node.paper);
  const content = node.label;
  document.querySelector('#paperDetail').innerHTML = `<p class="eyebrow">${node.kind === 'question' ? '研究问题' : '研究发现'} · ${node.venue}</p><h3>${content}</h3><p>${paper?.title || '未关联论文'}</p><p>${paper?.authors || ''}</p><p><strong>关联研究问题</strong><br>${paper?.question || '待提取'}</p><p><strong>核心发现</strong><br>${paper?.finding || '待提取'}</p>`;
}

document.querySelectorAll('.nav-item').forEach(button => button.addEventListener('click', () => switchView(button.dataset.view)));
document.querySelector('#refreshTopics').addEventListener('click', refreshTopics);
document.querySelector('#venueSelect').addEventListener('change', updateVenue);
document.querySelector('#yearMode').addEventListener('change', updateYearMode);
document.querySelector('#paperFiles').addEventListener('change', handleFiles);
document.querySelector('#librarySearch').addEventListener('input', event => renderLibrary(event.target.value));
document.querySelector('#runDiscovery').addEventListener('click', () => {
  const topic = document.querySelector('#topicInput').value.trim();
  if (!topic) return toast('请先输入或点选研究主题');
  if (!getYearSelection()) return toast('起始年份不能晚于结束年份');
  if (document.querySelector('#venueSelect').value === '__custom__' && !document.querySelector('#customVenue').value.trim()) return toast('请输入自定义会议或刊物');
  const venueSelect = document.querySelector('#venueSelect');
  runTask('discover', 2, {
    topic,
    venue: venueSelect.value === '__custom__' ? document.querySelector('#customVenue').value.trim() : venueSelect.value,
    years: getYearSelection(),
    distinction_only: document.querySelector('#awardOnly').checked,
    distinction_label: document.querySelector('#awardLabel').textContent
  });
});
document.querySelector('#runImport').addEventListener('click', () => {
  const links = document.querySelector('#paperLinks').value.split(/\n+/).map(value => value.trim()).filter(Boolean);
  const feedback = document.querySelector('#linkFeedback');
  if (!links.length && !state.files.length) {
    feedback.textContent = '请至少提供一个论文链接或 PDF 文档';
    feedback.className = 'feedback error';
    return;
  }
  feedback.textContent = `已接收 ${links.length} 个链接与 ${state.files.length} 个 PDF，准备精读`;
  feedback.className = 'feedback';
  runTask('import', links.length + state.files.length, { links });
});

setupVenues();
setupYears();
updateYearMode();
refreshTopics();
renderPipeline();
renderLibrary();
