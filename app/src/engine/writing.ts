/** Writing self-assessment mastery rules (no AI scoring in stage 1).
 *
 * 判定分三层，避免继续用「一条又一条针对某句的拒绝正则」堆规则：
 * 1. 词表：每个题目的诉求、事件、行名、完成标准写法和场景动作整理成数据（LIMITATION_SPECS / ESSAY_SPECS）。
 * 2. 判定项：每个要求对应一个具名规则（WRITING_RULES 里的 id）。规则只看从文本抽出的结构：
 *    分句、分句角色、场景主语与动作是否连在同一处、完成标准/假设/验证办法的位置。
 * 3. 反例：tests/writing-contract.test.ts 用表格钉住每个判定项的通过与不通过；
 *    新增拦截要求时先加反例行，再改词表或判定项，不再追加「只针对某句」的拒绝名单。
 */

export type RubricScore = {
  id: string;
  score: number;
  evidence: string;
};

const SEE_BODY = /^(见正文|同上|见上|全文|见上文|见下文)\s*$/i;

/**
 * 依据去掉首尾引号和空白后，整段必须出现在作文或说明里。
 * 不做前缀放行：只有开头相同、后面不在文中的句子不算依据。
 * 只写「见正文」不算。
 */
export function isValidEvidence(evidence: string, essay: string): boolean {
  const e = evidence.trim();
  if (!e) return false;
  if (SEE_BODY.test(e)) return false;
  const stripped = e
    .replace(/^[\s「『"""']+/, "")
    .replace(/[\s」』"""']+$/, "")
    .trim();
  if (!stripped) return false;
  if (SEE_BODY.test(stripped)) return false;
  return essay.includes(stripped);
}

const DIMENSION_LABEL: Record<string, string> = {
  audience: "对象和场景具体",
  done: "完成标准可检查",
  hypothesis: "假设被标出，并且有验证办法",
  no_fact: "没有把未验证的判断写成事实",
  cannot_prove: "写明不能证明所有律所都要按钮",
  scope: "说明这只是一段时间里的导出点击，或只覆盖部分律所",
};

export function dimensionLabel(id: string): string {
  return DIMENSION_LABEL[id] || id;
}

/* ============================== 判定项契约 ============================== */

export type WritingRuleKind = "limitation" | "essay";

export type WritingRule = {
  /** 契约里的稳定编号。反例表按它登记，新增规则必须先有反例行。 */
  id: string;
  kind: WritingRuleKind;
  label: string;
};

export type RuleViolation = {
  ruleId: string;
  problem: string;
};

export const LIMITATION_RULES: WritingRule[] = [
  { id: "limitation.answers_claim", kind: "limitation", label: "回答这个结果能不能证明题目里的诉求" },
  { id: "limitation.explains_limit", kind: "limitation", label: "说明这个结果为什么不能这样证明" },
];

export const ESSAY_RULES: WritingRule[] = [
  { id: "essay.scene", kind: "essay", label: "写出谁和场景" },
  { id: "essay.checkable", kind: "essay", label: "写出可检查的完成标准" },
  { id: "essay.assumption", kind: "essay", label: "标出未验证的假设" },
  { id: "essay.verify", kind: "essay", label: "写出验证办法" },
  { id: "essay.copy_guard", kind: "essay", label: "不能照搬正题、对上本变体诉求" },
];

export const WRITING_RULES: WritingRule[] = [...LIMITATION_RULES, ...ESSAY_RULES];

/* ============================== 通用文本结构 ============================== */

const CLAUSE_SPLIT = /[。；;，,、]/;
const CONNECTOR_PREFIX = /^(而且|并且|同时)/;

/** 场景只看抽查/假设/验证之前，避免完成标准里的「重复追问」「抽查」回填前面的谁。 */
const SCENE_BODY_END = /抽查|假设|未验证|验证办法|怎样验证|完成标准/;
/** 场景按分句判断：凡不是汉字、字母或数字的字符都是分句边界，不依赖符号名单。 */
const SCENE_CLAUSE_SPLIT = /[^\p{Script=Han}\p{L}\p{N}]+/u;

function splitClauses(text: string): string[] {
  return text.split(CLAUSE_SPLIT).map((part) => part.trim()).filter(Boolean);
}

function stripConnector(clause: string): string {
  return clause.replace(CONNECTOR_PREFIX, "").trim();
}

/* ============================== 1-03 局限说明 ============================== */

/** 局限说明所对的诉求：正题与 1-03-A 是导出按钮；1-03-B 是下载案件材料按钮。 */
export type LimitationTopic = "export_button" | "download_button";

export type LimitationOptions = {
  topic?: LimitationTopic;
};

/** 每个诉求只用一张词表描述：诉求怎么说、事件怎么写、结果行怎么称呼、目的分句怎么收尾。 */
type LimitationSpec = {
  claimLabel: string;
  denialFeature: RegExp;
  denialLoose: RegExp;
  eventPattern: string;
  clickKindPattern: string;
  rowNounPattern: string;
  continuesPurpose: RegExp;
  reasonProblem: string;
};

const LIMITATION_SPECS: Record<LimitationTopic, LimitationSpec> = {
  export_button: {
    claimLabel: "所有律所都要一个导出按钮",
    denialFeature: /按钮|所有律所/,
    denialLoose: /按钮|所有律所|导出|咨询记录|点击/,
    eventPattern: "(有)?(点击导出|导出咨询|导出点击|咨询记录)",
    clickKindPattern: "(导出点击|点击导出|导出咨询)",
    rowNounPattern: "(三行|四行|这[三四]行|这些行|这个结果|查询结果|导出记录|咨询记录)",
    continuesPurpose: /^(没有说明|并未说明|没能说明)(提出按钮的|提出的|这些|该)?(律所|律师)(要拿|要用|要)?(导出结果|导出|咨询记录|结果)?(做什么|干什么)$/,
    reasonProblem: "局限说明没有说明这个结果为什么不能证明所有律所都要按钮",
  },
  download_button: {
    claimLabel: "所有律所都要一个下载案件材料的按钮",
    denialFeature: /按钮|所有律所|下载|案件材料/,
    denialLoose: /按钮|所有律所|下载|案件材料|导出|咨询记录|点击/,
    eventPattern: "(有)?(点击下载|下载案件材料|下载点击|案件材料)",
    clickKindPattern: "(下载点击|点击下载|下载案件材料)",
    rowNounPattern: "(三行|四行|这[三四]行|这些行|这个结果|查询结果|下载记录|案件材料)",
    continuesPurpose: /^(没有说明|并未说明|没能说明)(提出下载的|提出的|这些|该)?(律所|律师)(要拿|要用|要)?(案件材料|下载结果|下载|材料|结果)?(做什么|干什么)$/,
    reasonProblem: "局限说明没有说明这个结果为什么不能证明所有律所都要下载案件材料的按钮",
  },
};

/** 分句角色：开头回答、重说否定、说明限制、补目的、其它（噪声）。只有前三类加上目的分句能撑住限制说明。 */
type LimitationRole = "opening_answer" | "restates_denial" | "explains_limit" | "purpose" | "noise";

const SUPPORTING_ROLES: LimitationRole[] = ["opening_answer", "restates_denial", "explains_limit", "purpose"];

const PERIOD = "(这一周|上上周|上周|这段时间|一段时间)";

/** 这一分句是否在说明这个结果本身的限制（只说范围、只覆盖部分律所、只说明一段时间）。 */
function explainsLimitation(clause: string, spec: LimitationSpec): boolean {
  const c = stripConnector(clause);
  const saysWhatItOnlyShows = new RegExp("(这|查询)?只说明.{0,4}" + PERIOD + ".{0,6}" + spec.eventPattern).test(c);
  const onlyThisWeeksClicks = new RegExp("这只是" + PERIOD + "的?" + spec.clickKindPattern).test(c);
  const rowsAreLimited = new RegExp("^(因为|所以|由于|因此)?" + spec.rowNounPattern + ".{0,12}(只来自|来自).{0,16}律所").test(c);
  const onlySomeFirmsClicked = /(因为|所以|由于|因此).{0,8}只有(部分|两家|三家)律所.{0,6}点击/.test(c)
    || /(这个结果|这些点击|导出点击|下载点击|点击事件).{0,12}只有(部分|两家|三家)律所/.test(c);
  return saysWhatItOnlyShows || onlyThisWeeksClicks || rowsAreLimited || onlySomeFirmsClicked;
}

function classifyLimitationClause(clause: string, index: number, spec: LimitationSpec): LimitationRole {
  const body = stripConnector(clause);
  // 开头的「不能。」是在回答这道题能不能证明。中间只剩否定词的分句没有说明这个结果本身。
  if (index === 0 && /^(不能|无法|不足|不足以|没法)$/.test(body)) return "opening_answer";
  // 开头的否定是在回答能不能证明。后面只把这句否定重说一遍，没有说明这个结果本身。
  if (
    index === 0
    && /(不能证明|无法证明|不足以证明|没法证明|不能说明所有|不能据此证明)/.test(body)
    && /所有律所/.test(body)
  ) {
    return "restates_denial";
  }
  if (explainsLimitation(clause, spec)) return "explains_limit";
  // 这一分句要整句说出缺的是律所要拿结果做什么。前后夹进别的内容，就不算在说明限制。
  if (spec.continuesPurpose.test(body)) return "purpose";
  return "noise";
}

const DENIAL_STRONG = /不能证明|无法证明|不足以证明|没法证明|不能说明所有|不能据此证明/;
const DENIAL_WEAK = /不能|无法|不足以/;

function analyzesClaimAnswer(t: string, spec: LimitationSpec): boolean {
  const denies = DENIAL_STRONG.test(t) || (DENIAL_WEAK.test(t) && /证明|说明/.test(t));
  const denied = t.match(/(?:不能证明|无法证明|不足以证明|没法证明|不能据此证明)([^。；;]*)/);
  const aboutClaim = denied
    ? spec.denialFeature.test(denied[1])
    : DENIAL_WEAK.test(t) && spec.denialLoose.test(t);
  return denies && aboutClaim;
}

export function limitationRuleViolations(text: string, options?: LimitationOptions): RuleViolation[] {
  const topic = options?.topic ?? "export_button";
  const spec = LIMITATION_SPECS[topic];
  const t = text.trim();
  const problems: RuleViolation[] = [];
  if (!analyzesClaimAnswer(t, spec)) {
    problems.push({
      ruleId: "limitation.answers_claim",
      problem: "局限说明没有回答这个结果能不能证明" + spec.claimLabel,
    });
  }
  const roles = splitClauses(t).map((clause, index) => classifyLimitationClause(clause, index, spec));
  const firstExplain = roles.indexOf("explains_limit");
  const explainsLimit = firstExplain >= 0
    && roles.slice(0, firstExplain).every((role) => SUPPORTING_ROLES.includes(role));
  if (!explainsLimit) {
    problems.push({ ruleId: "limitation.explains_limit", problem: spec.reasonProblem });
  }
  return problems;
}

/** 1-03 局限说明要回答能不能证明所有律所都要该按钮，并说明这个结果为什么不能这样证明。 */
export function limitationCoversQuestion(text: string, options?: LimitationOptions): string[] {
  return limitationRuleViolations(text, options).map((v) => v.problem);
}

/* ============================== 1-06 一页需求说明 ============================== */

/** 1-06 作文主题：正题导出；变体 A 委托进度；变体 B 重复追问。 */
export type EssayTopic = "export" | "progress" | "followup";

const WHO = /律师|接待|助理|当事人/;
const VERIFY_PRESENT = /验证|查看这些|检索结果|怎样验证/;

/** 场景判定的共用结构：先看单个分句能否自证，再看相邻两分句能否合成一处。 */
type SceneSpec = {
  single: Array<(clause: string) => boolean>;
  pairs: Array<[(clause: string) => boolean, (clause: string) => boolean]>;
};

/** 接待律师和后面的动作或情况之间，若以并列连词或「的」收尾，只是把「接待律师」单独列出，不算同一处写出谁和场景。
 * 「接待律师和助理要用」这类并列主语仍算连上。 */
function sceneLinkOk(gap: string): boolean {
  return !/(?:以及|还有|或者|和|与|及|或|的)$/.test(gap);
}

function clauseHasLinkedLawyer(clause: string, predicate: RegExp, maxGap: number): boolean {
  const lawyer = /(接待律师|律师|助理)/g;
  let m: RegExpExecArray | null;
  while ((m = lawyer.exec(clause))) {
    const rest = clause.slice(m.index + m[0].length);
    const hit = predicate.exec(rest);
    if (!hit) continue;
    const gap = rest.slice(0, hit.index);
    if (gap.length <= maxGap && sceneLinkOk(gap)) return true;
  }
  return false;
}

function sceneClauses(text: string): string[] {
  const body = text.split(SCENE_BODY_END)[0];
  return body.split(SCENE_CLAUSE_SPLIT).map((c) => c.trim()).filter(Boolean);
}

function matchesScene(clauses: string[], spec: SceneSpec): boolean {
  if (clauses.some((c) => spec.single.some((check) => check(c)))) return true;
  for (let i = 0; i + 1 < clauses.length; i++) {
    for (const [a, b] of spec.pairs) {
      if ((a(clauses[i]) && b(clauses[i + 1])) || (a(clauses[i + 1]) && b(clauses[i]))) return true;
    }
  }
  return false;
}

/* ---- 正题：导出咨询记录交给主办律师核对 ---- */
const EXPORT_SCENE: SceneSpec = {
  single: [
    (c) => /(接待律师|主办律师|律师|助理).{0,24}(要把|需要|想).{0,30}(交给|导出)/.test(c) && /咨询记录/.test(c),
  ],
  pairs: [],
};

/* ---- 变体 A：当事人询问委托进度，接待律师要查出或告诉进度 ---- */
const progressLooksUp = (c: string) =>
  clauseHasLinkedLawyer(c, /(要|想|用).{0,40}(查|查出|查看|告诉|得到).{0,36}(进度|委托)/, 48);
const progressFacesAsking = (c: string) =>
  clauseHasLinkedLawyer(c, /(在|面对).{0,20}(当事人).{0,20}(询问|问).{0,16}(委托进度|进度)/, 24);
const progressPartyAsks = (c: string) => /(当事人).{0,16}(询问|问).{0,16}(委托进度|进度)/.test(c);
const progressPartyAsksThenLawyerActs = (c: string) =>
  progressPartyAsks(c) && clauseHasLinkedLawyer(c, /(要|想|用).{0,20}(查|查出|查看|告诉|得到)/, 40);

const PROGRESS_SCENE: SceneSpec = {
  single: [progressLooksUp, progressFacesAsking, progressPartyAsksThenLawyerActs],
  pairs: [[progressPartyAsks, progressLooksUp]],
};

/* ---- 变体 B：同一处写出当事人重复追问和接待律师要得到或给出接上前文的回复 ---- */
const FOLLOWUP_CONNECTED_PRIOR = "(?:(?:接上|带上|用上|衔接|延续|承接).{0,16}(?:前次|前面|此前|前文|之前|上次|先前)|(?:此前|前面|前次|上次|先前).{0,6}(?:已|已经).{0,4}(?:说明|答过|回答))";
const followupPartyRepeats = (c: string) => /当事人.{0,24}(重复追问|反复追问|反复问|重复问)/.test(c);
const followupLawyerConnected = (c: string) =>
  clauseHasLinkedLawyer(
    c,
    new RegExp("(?:要|想|得|需要).{0,24}(?:得到|给出|接上|带上|说明|回复|提供|拿到).{0,28}" + FOLLOWUP_CONNECTED_PRIOR),
    48,
  )
  || clauseHasLinkedLawyer(
    c,
    new RegExp("(?:要|想|得|需要).{0,16}(?:接上|带上|衔接|延续|承接).{0,16}(?:前次|前面|此前|前文|之前|上次|先前)"),
    40,
  );
const followupLawyerWithPartyRepeat = (c: string) =>
  followupPartyRepeats(c) && clauseHasLinkedLawyer(c, /当事人.{0,24}(?:重复追问|反复追问|反复问|重复问)/, 36);
const followupOutcomeContinues = (c: string) =>
  /^(?:要|想|得|需要)/.test(c)
  && new RegExp(FOLLOWUP_CONNECTED_PRIOR).test(c)
  && !/(?:接待律师|律师|助理)/.test(c);

const FOLLOWUP_SCENE: SceneSpec = {
  single: [(c) => followupPartyRepeats(c) && followupLawyerConnected(c)],
  pairs: [
    [followupPartyRepeats, followupLawyerConnected],
    [followupLawyerWithPartyRepeat, followupOutcomeContinues],
  ],
};

type EssaySpec = {
  copyProblem: string | null;
  copyGuard: ((t: string) => boolean) | null;
  copyTail: ((t: string) => boolean) | null;
  scene: (t: string) => boolean;
  checkable: (t: string, beforeAssumption: string) => boolean;
  assumption: (assumptionBody: string) => boolean;
  verifyPresent: RegExp;
  verifyAboutWork: (verifyTail: string) => boolean;
};

/** 照搬正题导出咨询记录、却几乎不写本变体诉求。 */
function rejectsExportCopy(t: string): boolean {
  const exportHeavy = /导出咨询记录/.test(t) || (/导出/.test(t) && /咨询记录/.test(t) && /主办律师核对/.test(t));
  return exportHeavy;
}

const ASSUMPTION_SPLIT = /验证办法|怎样验证/;
const ASSUMPTION_HEAD = /假设|未验证/;

function assumptionBody(t: string): string {
  const at = t.search(ASSUMPTION_HEAD);
  if (at < 0) return "";
  return t.slice(at).replace(/^(?:未验证的?|假设)+/, "").split(ASSUMPTION_SPLIT)[0];
}

function verifyTail(t: string): string {
  const parts = t.split(ASSUMPTION_SPLIT);
  return parts.length > 1 ? parts.slice(1).join("") : (t.split(/(?<!未)验证/)[1] || "");
}

const VERIFY_METHOD = /看|查|问|对比|统计|检索|访谈|打开/;
const VERIFY_RESULT_TAIL = /(^|[是的\s])(看|查看|检查|打开)(这些)?(失败的?)?(会话|请求|记录)?的?检索结果/;

const EXPORT_SPEC: EssaySpec = {
  copyProblem: null,
  copyGuard: null,
  copyTail: null,
  scene: (t) => matchesScene([t], EXPORT_SCENE),
  checkable: (t) => /抽查.{0,24}(咨询记录|约定范围|内容是咨询)/.test(t),
  assumption: (body) =>
    /(当事人|律师|接待|用户|主办).{0,6}(需要|想要|要).{0,8}(记录|导出|咨询)/.test(body)
    || /(检索|查询).{0,6}(没|没有|未|不能).{0,6}(取到|找到|拿到|返回|命中)/.test(body)
    || /(失败|答非所问|问题).{0,6}(来自|因为|由于).{0,8}(检索|导出|记录|前文|咨询)/.test(body)
    || /(记录|导出说明|咨询记录).{0,8}(没有|没被|未被|不是|未)/.test(body),
  verifyPresent: VERIFY_PRESENT,
  verifyAboutWork: (tail) =>
    /(看|查看|查|问|对比|统计|访谈|打开).{0,10}(请求|会话|导出|记录|检索).{0,16}(是否|有没有|有无).{0,6}(包含|包括|有|是).{0,12}(咨询记录|记录|导出说明|导出|说明|前文)/.test(tail)
    || VERIFY_RESULT_TAIL.test(tail.trim()),
};

const PROGRESS_SPEC: EssaySpec = {
  copyProblem: "作文照搬了正题的导出咨询记录，没有对上本变体的委托进度诉求",
  copyGuard: (t) => rejectsExportCopy(t) && !/委托进度|进度/.test(t),
  copyTail: (t) => rejectsExportCopy(t) && /导出咨询记录/.test(t) && !/委托进度/.test(t),
  scene: (t) => matchesScene(sceneClauses(t), PROGRESS_SCENE),
  checkable: (_t, before) =>
    /抽查.{0,48}(进度询问|这类进度询问|一组进度询问|一组进度)/.test(before)
    && /(回复|给出).{0,40}进度/.test(before),
  assumption: (body) =>
    /(进度|委托|检索).{0,20}(没|没有|未|不能).{0,8}(取到|找到|拿到|命中)/.test(body)
    || /(答非所问|失败).{0,12}(来自|因为|由于).{0,12}(检索|进度)/.test(body)
    || /(当事人|律师).{0,8}(需要|想要|要).{0,8}(进度|委托)/.test(body),
  verifyPresent: VERIFY_PRESENT,
  verifyAboutWork: (tail) =>
    /(看|查看|查|检查|打开).{0,10}(请求|会话|记录|检索).{0,16}(是否|有没有|有无|看).{0,12}(包含|包括|有|是|取到|找到).{0,20}(进度|委托|进度记录)/.test(tail)
    || /(检索结果|进度记录).{0,28}(有没有|是否|看).{0,20}(进度|委托|取到)/.test(tail)
    || VERIFY_RESULT_TAIL.test(tail.trim()),
};

const FOLLOWUP_SPEC: EssaySpec = {
  copyProblem: "作文照搬了正题的导出咨询记录，没有对上本变体的重复追问诉求",
  copyGuard: (t) => rejectsExportCopy(t) && !/重复追问|前文|还缺/.test(t),
  copyTail: (t) => rejectsExportCopy(t) && /导出咨询记录/.test(t) && !/重复追问/.test(t),
  scene: (t) => matchesScene(sceneClauses(t), FOLLOWUP_SCENE),
  checkable: (_t, before) =>
    /抽查.{0,48}(重复追问|一组重复)/.test(before)
    && (
      /(回复|指出).{0,48}(此前|已说明).{0,20}(的内容|的事项|的部分|的材料)/.test(before)
      || /(回复|指出).{0,48}(当前仍缺|仍缺|还缺).{0,12}(的)?(事项|内容|材料|什么|哪些)/.test(before)
    ),
  assumption: (body) =>
    /(前文|上下文|前面的内容|对话前面)/.test(body)
    || /(重复追问|答非所问).{0,20}(没有|没|未).{0,12}(带上|接上|用到)/.test(body)
    || /(回复).{0,12}(没有|没|未).{0,12}(前文|前面)/.test(body),
  verifyPresent: /验证|查看这些|检索结果|怎样验证|会话/,
  verifyAboutWork: (tail) =>
    /(看|查看|检查).{0,12}(这些)?(重复追问)?(的)?(会话|回复).{0,28}(有没有|是否|看).{0,20}(用到|带上|接上|包含).{0,12}(前文|前面|此前)/.test(tail)
    || /(会话|回复).{0,24}(有没有|是否).{0,16}(用到|带上|接上).{0,12}(前文|前面)/.test(tail),
};

const ESSAY_SPECS: Record<EssayTopic, EssaySpec> = {
  export: EXPORT_SPEC,
  progress: PROGRESS_SPEC,
  followup: FOLLOWUP_SPEC,
};

export function essayRuleViolations(text: string, topic: EssayTopic = "export"): RuleViolation[] {
  const t = text.trim();
  const spec = ESSAY_SPECS[topic];
  const problems: RuleViolation[] = [];
  if (spec.copyGuard && spec.copyGuard(t)) {
    return [{ ruleId: "essay.copy_guard", problem: spec.copyProblem! }];
  }
  if (!WHO.test(t) || !spec.scene(t)) {
    problems.push({ ruleId: "essay.scene", problem: "作文没有写出谁和场景" });
  }
  // 完成标准只看假设之前：抽查后要写出回复给出了什么，不能停在「回复给出」。
  const beforeAssumption = t.split(/假设|未验证/)[0];
  if (!spec.checkable(t, beforeAssumption)) {
    problems.push({ ruleId: "essay.checkable", problem: "作文没有写出可检查的完成标准" });
  }
  if (!ASSUMPTION_HEAD.test(t) || !spec.assumption(assumptionBody(t))) {
    problems.push({ ruleId: "essay.assumption", problem: "作文没有标出未验证的假设" });
  }
  const tail = verifyTail(t);
  if (!spec.verifyPresent.test(t) || !VERIFY_METHOD.test(tail) || !spec.verifyAboutWork(tail)) {
    problems.push({ ruleId: "essay.verify", problem: "作文没有写出验证办法" });
  }
  if (spec.copyTail && spec.copyTail(t)) {
    problems.push({ ruleId: "essay.copy_guard", problem: spec.copyProblem! });
  }
  return problems;
}

/** 1-06 一页需求说明要写出谁和场景、可检查的完成标准、标出的假设和验证办法，不能只把这些要求里的词排在一起。 */
export function essayCoversRequirement(text: string, topic: EssayTopic = "export"): string[] {
  return essayRuleViolations(text, topic).map((v) => v.problem);
}

/* ============================== 自评掌握判定 ============================== */

export function writingMastery(input: {
  essay: string;
  scores: RubricScore[];
  rubricIds: string[];
  threshold?: number;
  contentProblems?: string[];
}): { mastered: boolean; reasons: string[] } {
  const reasons: string[] = [];
  const essay = input.essay.trim();
  if (!essay) {
    reasons.push("作文尚未提交");
    return { mastered: false, reasons };
  }
  const threshold = input.threshold ?? 4;
  const byId = new Map(input.scores.map((s) => [s.id, s]));
  for (const id of input.rubricIds) {
    const s = byId.get(id);
    if (!s) {
      reasons.push("缺少「" + dimensionLabel(id) + "」的评分");
      continue;
    }
    if (!isValidEvidence(s.evidence, essay)) {
      reasons.push("「" + dimensionLabel(id) + "」未引用或摘出文中对应原文（只写「见正文」不算）");
    }
    if (s.score < 1 || s.score > 5) {
      reasons.push("「" + dimensionLabel(id) + "」分数须在 1–5");
    }
  }
  if (input.scores.length < input.rubricIds.length) {
    reasons.push("每个计分维度都需要评分和依据");
  }
  const avg =
    input.scores.reduce((a, s) => a + s.score, 0) / Math.max(input.scores.length, 1);
  if (avg < threshold) {
    reasons.push("量表均分 " + avg.toFixed(2) + " < " + threshold + "/5");
  }
  if (input.contentProblems && input.contentProblems.length) {
    reasons.push(...input.contentProblems);
  }
  return { mastered: reasons.length === 0, reasons };
}
