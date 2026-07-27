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
  document.querySelector('#pageTitle').textContent = { workspace: '新建论文笔记', library: '阅读清单', graph: '关系图谱', models: '模型配置' }[id];
  if (id === 'graph') renderGraph();
  if (id === 'models') {
    updateModelServiceState();
    loadModelConfigs();
  }
}

async function agentRequest(path, options = {}) {
  const context = window.PapertrailContext;
  const baseUrl = window.PAPERTRAIL_CONFIG?.agentApiUrl;
  if (!context || !baseUrl) throw new Error('模型服务尚未部署');
  const { data } = await context.supabase.auth.getSession();
  const response = await fetch(`${baseUrl.replace(/\/$/, '')}${path}`, {
    ...options,
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${data.session?.access_token}`, ...(options.headers || {}) }
  });
  if (!response.ok) {
    const detail = await response.json().catch(() => ({}));
    throw new Error(detail.detail || `请求失败 (${response.status})`);
  }
  return response.status === 204 ? null : response.json();
}

async function updateModelServiceState() {
  const form = document.querySelector('#modelConfigForm');
  const notice = document.querySelector('#modelServiceNotice');
  const button = document.querySelector('#modelSaveButton');
  const baseUrl = window.PAPERTRAIL_CONFIG?.agentApiUrl;
  let message = '';
  if (!baseUrl) {
    message = 'Papertrail 模型服务尚未部署，暂时无法安全保存 API Key。部署 Agent 并配置服务地址后，此处会自动开放。';
  } else {
    try {
      const response = await fetch(`${baseUrl.replace(/\/$/, '')}/healthz`, { signal: AbortSignal.timeout(5000) });
      if (!response.ok) throw new Error();
    } catch {
      message = '无法连接 Papertrail 模型服务。你的 API Key 尚未提交或保存，请等待服务恢复后重试。';
    }
  }
  const available = !message;
  notice.textContent = message;
  notice.classList.toggle('hidden', available);
  form.querySelectorAll('input').forEach(input => { input.disabled = !available; });
  button.disabled = !available;
  button.textContent = available ? '保存模型' : (baseUrl ? '模型服务不可用' : '等待模型服务部署');
  return available;
}

async function loadModelConfigs() {
  const list = document.querySelector('#modelConfigList');
  list.innerHTML = '<p class="model-empty">正在读取…</p>';
  try {
    const configs = await agentRequest('/api/model-configs');
    list.innerHTML = configs.length ? configs.map((config, index) => `
      <div class="model-config" data-id="${config.id}">
        <span class="model-priority">${index + 1}</span>
        <div><strong>${escapeHtml(config.label)}</strong><small>${escapeHtml(config.model_name)} · ${escapeHtml(config.base_url)}</small><small>${config.api_key_masked}</small></div>
        <label class="model-toggle"><input type="checkbox" ${config.enabled ? 'checked' : ''} aria-label="启用 ${escapeHtml(config.label)}"><span>启用</span></label>
        <div class="model-actions"><button type="button" data-action="up" title="提高优先级" ${index === 0 ? 'disabled' : ''}>↑</button><button type="button" data-action="down" title="降低优先级" ${index === configs.length - 1 ? 'disabled' : ''}>↓</button><button type="button" data-action="delete" title="删除模型">×</button></div>
      </div>`).join('') : '<p class="model-empty">尚未配置个人模型。任务将使用 Papertrail 默认模型。</p>';
  } catch (error) {
    list.innerHTML = `<p class="model-empty error">${escapeHtml(error.message)}</p>`;
  }
}

function escapeHtml(value) {
  return String(value).replace(/[&<>"']/g, char => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[char]));
}

async function reorderModel(element, direction) {
  const rows = [...document.querySelectorAll('.model-config')];
  const index = rows.indexOf(element);
  const target = index + direction;
  if (target < 0 || target >= rows.length) return;
  [rows[index], rows[target]] = [rows[target], rows[index]];
  await agentRequest('/api/model-configs/order', { method: 'PUT', body: JSON.stringify({ ids: rows.map(row => row.dataset.id) }) });
  await loadModelConfigs();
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

const stageLabels = {
  queued: ['等待执行', 0],
  starting: ['启动 Agent', 0],
  retrieving: ['检索与获取论文', 0],
  reading: ['证据约束精读', 1],
  rendering: ['生成笔记图片', 3],
  review: ['等待发布审校', 4],
  failed: ['任务失败', -1]
};

async function monitorWorkflow(runId) {
  const { supabase } = window.PapertrailContext;
  for (;;) {
    const { data, error } = await supabase
      .from('workflow_runs')
      .select('status,stage,progress,output,error')
      .eq('id', runId)
      .single();
    if (error) throw error;
    const [label, pipelineIndex] = stageLabels[data.stage] || [data.stage, 0];
    document.querySelector('#pipelineState').textContent = `${label} · ${data.progress}%`;
    renderPipeline(pipelineIndex);
    if (data.status === 'completed') return data;
    if (data.status === 'failed') throw new Error(data.error || 'Agent 任务执行失败');
    await new Promise(resolve => setTimeout(resolve, 2000));
  }
}

async function runTask(kind, count, input) {
  if (state.task) return toast('已有任务正在运行');
  state.task = { kind };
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
  if (queued.preview) {
    renderPipeline(pipelineSteps.length);
    chip.textContent = '预览完成';
    state.task = null;
    toast(`预览完成：${count} 个论文输入。`);
    return;
  }
  chip.textContent = '等待 Agent 执行';
  try {
    const result = await monitorWorkflow(queued.id);
    renderPipeline(pipelineSteps.length);
    chip.textContent = '已生成，等待发布审校';
    await loadUserWorkspace(window.PapertrailContext.supabase, window.PapertrailContext.user.id);
    state.task = null;
    toast(`Agent 已完成：${result.output?.papers?.length || count} 篇论文。`);
  } catch (error) {
    state.task = null;
    renderPipeline();
    chip.textContent = '任务失败';
    toast(`Agent 执行失败：${error.message}`);
  }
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
document.querySelector('.settings').addEventListener('click', () => switchView('models'));
document.querySelector('#modelConfigForm').addEventListener('submit', async event => {
  event.preventDefault();
  const message = document.querySelector('#modelConfigMessage');
  const button = document.querySelector('#modelSaveButton');
  if (!(await updateModelServiceState())) return;
  message.textContent = '正在加密保存…';
  button.disabled = true;
  try {
    await agentRequest('/api/model-configs', { method: 'POST', body: JSON.stringify({
      label: document.querySelector('#modelLabel').value.trim(),
      base_url: document.querySelector('#modelBaseUrl').value.trim(),
      model_name: document.querySelector('#modelName').value.trim(),
      api_key: document.querySelector('#modelApiKey').value,
      enabled: true
    }) });
    event.target.reset();
    message.textContent = '已保存';
    await loadModelConfigs();
  } catch (error) {
    message.textContent = `保存失败：${error.message}`;
    toast(`保存失败：${error.message}`);
  } finally {
    button.disabled = false;
    button.textContent = '保存模型';
  }
});
document.querySelector('#modelConfigList').addEventListener('click', async event => {
  const button = event.target.closest('button[data-action]');
  if (!button) return;
  const row = button.closest('.model-config');
  try {
    if (button.dataset.action === 'up') await reorderModel(row, -1);
    if (button.dataset.action === 'down') await reorderModel(row, 1);
    if (button.dataset.action === 'delete') {
      await agentRequest(`/api/model-configs/${row.dataset.id}`, { method: 'DELETE' });
      await loadModelConfigs();
    }
  } catch (error) { toast(`模型配置失败：${error.message}`); }
});
document.querySelector('#modelConfigList').addEventListener('change', async event => {
  if (event.target.type !== 'checkbox') return;
  const row = event.target.closest('.model-config');
  try {
    await agentRequest(`/api/model-configs/${row.dataset.id}/enabled`, { method: 'PUT', body: JSON.stringify({ enabled: event.target.checked }) });
  } catch (error) { event.target.checked = !event.target.checked; toast(`模型配置失败：${error.message}`); }
});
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
