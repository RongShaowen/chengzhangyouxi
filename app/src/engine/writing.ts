/** Writing self-assessment mastery rules (no AI scoring in stage 1). */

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

const LIMIT_LABELS = [
  "不能证明", "无法证明", "不足以证明", "没法证明", "不能说明所有", "不能据此证明",
  "这一周", "上上周", "上周", "这段时间", "一段时间", "部分律所", "只来自", "只说明",
  "范围", "律所数量", "不是所有", "并非所有", "没有说明", "不能", "无法", "不足以", "证明", "说明",
];

function stripLabels(text: string, labels: string[]): string {
  let rest = text.replace(/[\s，。、；：,.!！?？"""'‘’（）()【】\[\]·…—\-：:]/g, "");
  const ordered = [...labels].sort((a, b) => b.length - a.length);
  let changed = true;
  while (changed && rest) {
    changed = false;
    for (const label of ordered) {
      if (label && rest.includes(label)) {
        rest = rest.split(label).join("");
        changed = true;
      }
    }
  }
  return rest;
}

/** 局限说明所对的诉求：正题与 1-03-A 是导出按钮；1-03-B 是下载案件材料按钮。 */
export type LimitationTopic = "export_button" | "download_button";

export type LimitationOptions = {
  topic?: LimitationTopic;
};

/** 1-03 局限说明要回答能不能证明所有律所都要该按钮，并说明这个结果为什么不能这样证明。 */
export function limitationCoversQuestion(text: string, options?: LimitationOptions): string[] {
  const topic: LimitationTopic = options?.topic ?? "export_button";
  const t = text.trim();
  const problems: string[] = [];
  const claimLabel = topic === "download_button"
    ? "所有律所都要一个下载案件材料的按钮"
    : "所有律所都要一个导出按钮";
  const denies = /不能证明|无法证明|不足以证明|没法证明|不能说明所有|不能据此证明/.test(t)
    || (/不能|无法|不足以/.test(t) && /证明|说明/.test(t));
  const denied = t.match(/(?:不能证明|无法证明|不足以证明|没法证明|不能据此证明)([^。；;]*)/);
  const denialFeature = topic === "download_button"
    ? /按钮|所有律所|下载|案件材料/
    : /按钮|所有律所/;
  const denialLoose = topic === "download_button"
    ? /按钮|所有律所|下载|案件材料|导出|咨询记录|点击/
    : /按钮|所有律所|导出|咨询记录|点击/;
  const denialAboutClaim = denied
    ? denialFeature.test(denied[1])
    : /不能|无法|不足以/.test(t) && denialLoose.test(t);
  if (!denies || !denialAboutClaim) {
    problems.push("局限说明没有回答这个结果能不能证明" + claimLabel);
  }
  const clauses = t.split(/[。；;，,、]/).map((part) => part.trim()).filter(Boolean);
  const continuesLimitExport = /^(没有说明|并未说明|没能说明)(提出按钮的|提出的|这些|该)?(律所|律师)(要拿|要用|要)?(导出结果|导出|咨询记录|结果)?(做什么|干什么)$/;
  const continuesLimitDownload = /^(没有说明|并未说明|没能说明)(提出下载的|提出的|这些|该)?(律所|律师)(要拿|要用|要)?(案件材料|下载结果|下载|材料|结果)?(做什么|干什么)$/;
  const supportsLimit = (clause: string, index: number) => {
    const body = clause.replace(/^(而且|并且|同时)/, "").trim();
    // 开头的「不能。」是在回答这道题能不能证明。中间只剩否定词的分句没有说明这个结果本身。
    const openingAnswer = index === 0 && /^(不能|无法|不足|不足以|没法)$/.test(body);
    // 开头的否定是在回答能不能证明。后面只把这句否定重说一遍，没有说明这个结果本身。
    const deniesClaim = index === 0
      && /(不能证明|无法证明|不足以证明|没法证明|不能说明所有|不能据此证明)/.test(body)
      && /所有律所/.test(body);
    // 这一分句要整句说出缺的是律所要拿结果做什么。前后夹进别的内容，就不算在说明限制。
    const continuesLimit = topic === "download_button"
      ? continuesLimitDownload.test(body)
      : continuesLimitExport.test(body);
    return openingAnswer || deniesClaim || clauseExplains(clause) || clauseExplains(body) || continuesLimit;
  };
  const clauseExplains = (clause: string) => {
    clause = clause.replace(/^(而且|并且|同时)/, "").trim();
    const period = "(这一周|上上周|上周|这段时间|一段时间)";
    const exportEvent = "(有)?(点击导出|导出咨询|导出点击|咨询记录)";
    const downloadEvent = "(有)?(点击下载|下载案件材料|下载点击|案件材料)";
    const event = topic === "download_button" ? downloadEvent : exportEvent;
    const saysWhatItOnlyShows = new RegExp("(这|查询)?只说明.{0,4}" + period + ".{0,6}" + event).test(clause);
    const clickKind = topic === "download_button"
      ? "(下载点击|点击下载|下载案件材料)"
      : "(导出点击|点击导出|导出咨询)";
    const onlyThisWeeksClicks = new RegExp("这只是" + period + "的?" + clickKind).test(clause);
    const rowNoun = topic === "download_button"
      ? "(三行|四行|这[三四]行|这些行|这个结果|查询结果|下载记录|案件材料)"
      : "(三行|四行|这[三四]行|这些行|这个结果|查询结果|导出记录|咨询记录)";
    const rowsAreLimited = new RegExp("^(因为|所以|由于|因此)?" + rowNoun + ".{0,12}(只来自|来自).{0,16}律所").test(clause);
    const onlySomeFirmsClicked = /(因为|所以|由于|因此).{0,8}只有(部分|两家|三家)律所.{0,6}点击/.test(clause)
      || /(这个结果|这些点击|导出点击|下载点击|点击事件).{0,12}只有(部分|两家|三家)律所/.test(clause);
    return saysWhatItOnlyShows || onlyThisWeeksClicks || rowsAreLimited || onlySomeFirmsClicked;
  };
  const explainsLimit = clauses.some((clause, index) => clauseExplains(clause) && clauses.slice(0, index).every((earlier, earlierIndex) => supportsLimit(earlier, earlierIndex)));
  if (!explainsLimit) {
    problems.push("局限说明没有说明这个结果为什么不能证明所有律所都要" + (topic === "download_button" ? "下载案件材料的按钮" : "按钮"));
  }
  return problems;
}

const ESSAY_LABELS = [
  "完成标准", "怎样算完成", "可以检查", "可检查", "验证办法", "怎样验证",
  "未验证", "假设", "验证", "场景", "情况下", "接待律师", "主办律师", "律师", "接待", "助理", "当事人", "时",
];

/** 1-06 作文主题：正题导出；变体 A 委托进度；变体 B 重复追问。 */
export type EssayTopic = "export" | "progress" | "followup";

/** 1-06 一页需求说明要写出谁和场景、可检查的完成标准、标出的假设和验证办法，不能只把这些要求里的词排在一起。 */
export function essayCoversRequirement(text: string, topic: EssayTopic = "export"): string[] {
  const t = text.trim();
  const problems: string[] = [];
  if (topic === "progress") {
    return essayCoversProgress(t, problems);
  }
  if (topic === "followup") {
    return essayCoversFollowup(t, problems);
  }
  return essayCoversExport(t, problems);
}

function essayCoversExport(t: string, problems: string[]): string[] {
  const who = /律师|接待|助理|当事人/.test(t);
  const scene = /(接待律师|主办律师|律师|助理).{0,24}(要把|需要|想).{0,30}(交给|导出)/.test(t)
    && /咨询记录/.test(t);
  if (!who || !scene) problems.push("作文没有写出谁和场景");
  const checkable = /抽查.{0,24}(咨询记录|约定范围|内容是咨询)/.test(t);
  if (!checkable) problems.push("作文没有写出可检查的完成标准");
  const assumption = /假设|未验证/.test(t);
  const assumptionAt = t.search(/假设|未验证/);
  const assumptionBody = assumption && assumptionAt >= 0
    ? t.slice(assumptionAt).replace(/^(?:未验证的?|假设)+/, "").split(/验证办法|怎样验证|验证/)[0]
    : "";
  const assumptionAboutWork = /(当事人|律师|接待|用户|主办).{0,6}(需要|想要|要).{0,8}(记录|导出|咨询)/.test(assumptionBody)
    || /(检索|查询).{0,6}(没|没有|未|不能).{0,6}(取到|找到|拿到|返回|命中)/.test(assumptionBody)
    || /(失败|答非所问|问题).{0,6}(来自|因为|由于).{0,8}(检索|导出|记录|前文|咨询)/.test(assumptionBody)
    || /(记录|导出说明|咨询记录).{0,8}(没有|没被|未被|不是|未)/.test(assumptionBody);
  if (!assumption || !assumptionAboutWork) problems.push("作文没有标出未验证的假设");
  const verify = /验证|查看这些|检索结果|怎样验证/.test(t);
  const verifyParts = t.split(/验证办法|怎样验证/);
  const verifyTail = verifyParts.length > 1
    ? verifyParts.slice(1).join("")
    : (t.split(/(?<!未)验证/)[1] || "");
  const verifyMethod = /看|查|问|对比|统计|检索|访谈|打开/.test(verifyTail);
  const verifyAboutWork = /(看|查看|查|问|对比|统计|访谈|打开).{0,10}(请求|会话|导出|记录|检索).{0,16}(是否|有没有|有无).{0,6}(包含|包括|有|是).{0,12}(咨询记录|记录|导出说明|导出|说明|前文)/.test(verifyTail)
    || /(^|[是的\s])(看|查看|检查|打开)(这些)?(失败的?)?(会话|请求|记录)?的?检索结果/.test(verifyTail.trim());
  if (!verify || !verifyMethod || !verifyAboutWork) problems.push("作文没有写出验证办法");
  return problems;
}

function rejectsExportCopy(t: string): boolean {
  // 照搬正题导出咨询记录、却几乎不写本变体诉求
  const exportHeavy = /导出咨询记录/.test(t) || (/导出/.test(t) && /咨询记录/.test(t) && /主办律师核对/.test(t));
  return exportHeavy;
}

/** 场景只看抽查/假设/验证之前，避免完成标准里的「重复追问」「抽查」回填前面的谁。 */
function essaySceneBody(t: string): string {
  return t.split(/抽查|假设|未验证|验证办法|怎样验证|完成标准/)[0];
}

/** 场景按分句判断：凡不是汉字、字母或数字的字符都是分句边界，不依赖符号名单。逗号等标点本身不作废，看每个分句自己写出了什么。 */
function essaySceneClauses(sceneBody: string): string[] {
  return sceneBody.split(/[^\p{Script=Han}\p{L}\p{N}]+/u).map((c) => c.trim()).filter(Boolean);
}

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

function essayCoversProgress(t: string, problems: string[]): string[] {
  if (rejectsExportCopy(t) && !/委托进度|进度/.test(t)) {
    problems.push("作文照搬了正题的导出咨询记录，没有对上本变体的委托进度诉求");
    return problems;
  }
  // 与正题同一条线：谁 + 动作场景须写在同一处（抽查之前），不能只排题目词，也不能用后面「抽查」里的「查」充动作。
  const who = /律师|接待|助理|当事人/.test(t);
  const sceneBody = essaySceneBody(t);
  // 按分句判断：同一分句写出接待律师和情况或动作；或相邻两分句，一分句写当事人询问委托进度，紧挨的分句自己写出接待律师要查出或告诉进度。
  // 单独的「接待律师」分句不能和后面的动作分句拼起来。
  const clauses = essaySceneClauses(sceneBody);
  const lawyerActs = (c: string) =>
    clauseHasLinkedLawyer(c, /(要|想|用).{0,40}(查|查出|查看|告诉|得到).{0,36}(进度|委托)/, 48);
  const lawyerSituation = (c: string) =>
    clauseHasLinkedLawyer(c, /(在|面对).{0,20}(当事人).{0,20}(询问|问).{0,16}(委托进度|进度)/, 24);
  const partyAsks = (c: string) => /(当事人).{0,16}(询问|问).{0,16}(委托进度|进度)/.test(c);
  const sameClausePartyThenLawyer = (c: string) =>
    partyAsks(c) && clauseHasLinkedLawyer(c, /(要|想|用).{0,20}(查|查出|查看|告诉|得到)/, 40);
  let scene = clauses.some((c) => lawyerActs(c) || lawyerSituation(c) || sameClausePartyThenLawyer(c));
  for (let i = 0; i + 1 < clauses.length && !scene; i++) {
    const a = clauses[i];
    const b = clauses[i + 1];
    if ((partyAsks(a) && lawyerActs(b)) || (lawyerActs(a) && partyAsks(b))) scene = true;
  }
  if (!who || !scene) problems.push("作文没有写出谁和场景");
  // 完成标准只看假设之前：抽查后要写出回复给出了什么，不能停在「回复给出」。
  const beforeAssumption = t.split(/假设|未验证/)[0];
  const checkable = /抽查.{0,48}(进度询问|这类进度询问|一组进度询问|一组进度)/.test(beforeAssumption)
    && /(回复|给出).{0,40}进度/.test(beforeAssumption);
  if (!checkable) problems.push("作文没有写出可检查的完成标准");
  const assumption = /假设|未验证/.test(t);
  const assumptionAt = t.search(/假设|未验证/);
  const assumptionBody = assumption && assumptionAt >= 0
    ? t.slice(assumptionAt).replace(/^(?:未验证的?|假设)+/, "").split(/验证办法|怎样验证|验证/)[0]
    : "";
  const assumptionAboutWork = /(进度|委托|检索).{0,20}(没|没有|未|不能).{0,8}(取到|找到|拿到|命中)/.test(assumptionBody)
    || /(答非所问|失败).{0,12}(来自|因为|由于).{0,12}(检索|进度)/.test(assumptionBody)
    || /(当事人|律师).{0,8}(需要|想要|要).{0,8}(进度|委托)/.test(assumptionBody);
  if (!assumption || !assumptionAboutWork) problems.push("作文没有标出未验证的假设");
  const verify = /验证|查看这些|检索结果|怎样验证/.test(t);
  const verifyParts = t.split(/验证办法|怎样验证/);
  const verifyTail = verifyParts.length > 1
    ? verifyParts.slice(1).join("")
    : (t.split(/(?<!未)验证/)[1] || "");
  const verifyMethod = /看|查|问|对比|统计|检索|访谈|打开/.test(verifyTail);
  // 与正题相同：检索结果前只允许固定结构词；夹进无关词不算写出验证办法。
  const verifyAboutWork = /(看|查看|查|检查|打开).{0,10}(请求|会话|记录|检索).{0,16}(是否|有没有|有无|看).{0,12}(包含|包括|有|是|取到|找到).{0,20}(进度|委托|进度记录)/.test(verifyTail)
    || /(检索结果|进度记录).{0,28}(有没有|是否|看).{0,20}(进度|委托|取到)/.test(verifyTail)
    || /(^|[是的\s])(看|查看|检查|打开)(这些)?(失败的?)?(会话|请求|记录)?的?检索结果/.test(verifyTail.trim());
  if (!verify || !verifyMethod || !verifyAboutWork) problems.push("作文没有写出验证办法");
  if (rejectsExportCopy(t) && /导出咨询记录/.test(t) && !/委托进度/.test(t)) {
    problems.push("作文照搬了正题的导出咨询记录，没有对上本变体的委托进度诉求");
  }
  return problems;
}

const FOLLOWUP_MISSING_CONNECTION =
  "场景里已写出当事人重复追问和接待律师，但还缺少「回复或说明要接上前次内容」：请写明接待律师要得到或给出接上前次内容的说明或回复，例如「当事人重复追问时，接待律师要得到接上前次内容的说明」";

/** R-4：只用于选择反馈文案，不改变场景是否通过。
 * 同一分句或相邻分句里，当事人重复追问与「接待律师要回复/说明/得到回复…」连在一起，但没有写接上前次内容。 */
function followupMissingConnection(clauses: string[]): boolean {
  const partyRepeats = (c: string) => /当事人.{0,24}(重复追问|反复追问|反复问|重复问)/.test(c);
  const connected = /(接上|带上|用上|衔接|延续|承接).{0,16}(前次|前面|此前|前文|之前|上次|先前)|(此前|前面|前次|上次|先前).{0,6}(已|已经).{0,4}(说明|答过|回答)/;
  const lawyerReply = (c: string) =>
    !connected.test(c)
    && clauseHasLinkedLawyer(c, /(?:要|想|得|需要).{0,12}(?:得到|给出|提供|拿到)?\s*(?:回复|说明)/, 24);
  const danglingReply = (c: string) =>
    /^(?:要|想|得|需要).{0,8}(?:得到|给出|提供|拿到)?(?:回复|说明)$/.test(c) && !/(?:接待律师|律师|助理)/.test(c);
  const lawyerListed = (c: string) => /^(?:接待律师|律师|助理)$/.test(c);
  for (const c of clauses) {
    if (partyRepeats(c) && lawyerReply(c)) return true;
  }
  for (let i = 0; i + 1 < clauses.length; i++) {
    const a = clauses[i];
    const b = clauses[i + 1];
    if ((partyRepeats(a) && lawyerReply(b)) || (lawyerReply(a) && partyRepeats(b))) return true;
    // 「当事人重复追问/接待律师/要说明」：接待律师单独列出，紧接着只写「要说明」。
    if (i + 2 < clauses.length) {
      const c = clauses[i + 2];
      if (partyRepeats(a) && lawyerListed(b) && danglingReply(c)) return true;
    }
  }
  return false;
}

function essayCoversFollowup(t: string, problems: string[]): string[] {
  if (rejectsExportCopy(t) && !/重复追问|前文|还缺/.test(t)) {
    problems.push("作文照搬了正题的导出咨询记录，没有对上本变体的重复追问诉求");
    return problems;
  }
  // 与正题同一条线：场景须在抽查之前同一处写出「当事人在重复追问」和接待律师要做什么；
  // 不是接待律师自己要/想/在重复追问，也不要求必须出现「同一位」。
  const who = /律师|接待|助理|当事人/.test(t);
  const sceneBody = essaySceneBody(t);
  const clauses = essaySceneClauses(sceneBody);
  // 同一处：同一个分句，或相邻分句把「当事人重复追问」和「接待律师要得到或给出接上前面说明的回复」连在一起。
  // 只写「接待律师在当事人」「面对当事人」「要回复」「要说明」，即使别处有「当事人重复追问」，也不算场景。
  // 不要求出现「同一位」。
  const partyRepeats = (c: string) => /当事人.{0,24}(重复追问|反复追问|反复问|重复问)/.test(c);
  const connectedPrior = "(?:(?:接上|带上|用上|衔接|延续|承接).{0,16}(?:前次|前面|此前|前文|之前|上次|先前)|(?:此前|前面|前次|上次|先前).{0,6}(?:已|已经).{0,4}(?:说明|答过|回答))";
  const lawyerConnected = (c: string) =>
    clauseHasLinkedLawyer(
      c,
      new RegExp("(?:要|想|得|需要).{0,24}(?:得到|给出|接上|带上|说明|回复|提供|拿到).{0,28}" + connectedPrior),
      48,
    )
    || clauseHasLinkedLawyer(
      c,
      new RegExp("(?:要|想|得|需要).{0,16}(?:接上|带上|衔接|延续|承接).{0,16}(?:前次|前面|此前|前文|之前|上次|先前)"),
      40,
    );
  const lawyerWithPartyRepeat = (c: string) =>
    partyRepeats(c) && clauseHasLinkedLawyer(c, /当事人.{0,24}(?:重复追问|反复追问|反复问|重复问)/, 36);
  const outcomeContinues = (c: string) =>
    /^(?:要|想|得|需要)/.test(c)
    && new RegExp(connectedPrior).test(c)
    && !/(?:接待律师|律师|助理)/.test(c);
  let scene = clauses.some((c) => partyRepeats(c) && lawyerConnected(c));
  for (let i = 0; i + 1 < clauses.length && !scene; i++) {
    const a = clauses[i];
    const b = clauses[i + 1];
    if (partyRepeats(a) && lawyerConnected(b)) scene = true;
    if (lawyerConnected(a) && partyRepeats(b)) scene = true;
    if (lawyerWithPartyRepeat(a) && outcomeContinues(b)) scene = true;
    if (outcomeContinues(a) && lawyerWithPartyRepeat(b)) scene = true;
  }
  if (!who || !scene) {
    // R-4：已在同一处写出当事人重复追问和接待律师要回复/说明，只是没写回复或说明要接上前次内容时，指出真正缺的部分。判定仍为未通过。
    problems.push(followupMissingConnection(clauses) ? FOLLOWUP_MISSING_CONNECTION : "作文没有写出谁和场景");
  }
  // 完成标准只看假设之前：回复要指出此前已说明的「什么」或仍缺的「什么」，不能截到「此前」「还缺」。
  const beforeAssumption = t.split(/假设|未验证/)[0];
  const checkable = /抽查.{0,48}(重复追问|一组重复)/.test(beforeAssumption)
    && (
      /(回复|指出).{0,48}(此前|已说明).{0,20}(的内容|的事项|的部分|的材料)/.test(beforeAssumption)
      || /(回复|指出).{0,48}(当前仍缺|仍缺|还缺).{0,12}(的)?(事项|内容|材料|什么|哪些)/.test(beforeAssumption)
    );
  if (!checkable) problems.push("作文没有写出可检查的完成标准");
  const assumption = /假设|未验证/.test(t);
  const assumptionAt = t.search(/假设|未验证/);
  const assumptionBody = assumption && assumptionAt >= 0
    ? t.slice(assumptionAt).replace(/^(?:未验证的?|假设)+/, "").split(/验证办法|怎样验证|验证/)[0]
    : "";
  const assumptionAboutWork = /(前文|上下文|前面的内容|对话前面)/.test(assumptionBody)
    || /(重复追问|答非所问).{0,20}(没有|没|未).{0,12}(带上|接上|用到)/.test(assumptionBody)
    || /(回复).{0,12}(没有|没|未).{0,12}(前文|前面)/.test(assumptionBody);
  if (!assumption || !assumptionAboutWork) problems.push("作文没有标出未验证的假设");
  const verify = /验证|查看这些|检索结果|怎样验证|会话/.test(t);
  const verifyParts = t.split(/验证办法|怎样验证/);
  const verifyTail = verifyParts.length > 1
    ? verifyParts.slice(1).join("")
    : (t.split(/(?<!未)验证/)[1] || "");
  const verifyMethod = /看|查|问|对比|统计|检索|访谈|打开/.test(verifyTail);
  // 要写出查什么、看什么；会话前夹无关词、或不说要核对前文，不算验证办法。
  const verifyAboutWork = /(看|查看|检查).{0,12}(这些)?(重复追问)?(的)?(会话|回复).{0,28}(有没有|是否|看).{0,20}(用到|带上|接上|包含).{0,12}(前文|前面|此前)/.test(verifyTail)
    || /(会话|回复).{0,24}(有没有|是否).{0,16}(用到|带上|接上).{0,12}(前文|前面)/.test(verifyTail);
  if (!verify || !verifyMethod || !verifyAboutWork) problems.push("作文没有写出验证办法");
  if (rejectsExportCopy(t) && /导出咨询记录/.test(t) && !/重复追问/.test(t)) {
    problems.push("作文照搬了正题的导出咨询记录，没有对上本变体的重复追问诉求");
  }
  return problems;
}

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
