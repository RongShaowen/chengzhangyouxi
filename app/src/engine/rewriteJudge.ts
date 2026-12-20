/**
 * 1-01 改写与 1-01 变体（重试、复习）的判定。
 * 目标 1.A.1：写出谁、在什么情况下、要完成什么、怎样算完成，且完成标准可检查。
 * 这是按关键词和句式做的规则判定，不是人工或 AI 评分。
 */

export type RewriteFields = { who: string; situation: string; goal: string; done: string };
export type RewriteTopic = "main" | "1-01-A" | "1-01-B";

export type RewriteJudgement = { ok: boolean; problems: string[]; reason: string };

const FIELD_LABEL: Record<keyof RewriteFields, string> = {
  who: "谁",
  situation: "在什么情况下",
  goal: "要完成什么",
  done: "怎样算完成",
};

const ROLE = /律师|接待|助理|当事人|主办|同事|律所/;
const SOLUTION_AS_NEED = /导出按钮|加个?按钮|一键整理|支持.{0,4}手机|加个功能|做个功能|做个一键/;
const VAGUE_DONE = /优化体验|体验更好|更好用|更好的体验|提升体验|更方便|体验好/;
const GUESS_AS_CAUSE = /提示词太长/;
const EXPORT_TOPIC = /导出咨询记录|导出按钮|导出记录|上周咨询记录|咨询记录/;
const CHECKABLE =
  /抽查|检查|核对|测试|验证|确认|能否|能拿到|能打开|能看到|能找到|能回看|可以打开|可以得到|拿到|打开|看到|得到|内容是|约定|不是|是否|排好|排成|顺序|正确|准确|一致|成功|%|比例|全部|每次|范围内/;


const CIRCUMSTANCE = /时|后|当|在|中|期间|之外|以外|情况下|之前|以前/;
const GOAL_ACTION = /回看|拿到|整理|排|看|打开|交给|完成|取得|获取|得到|找到|核对|导出/;

/** 关键词后面接重复语气字或乱码，不算写出了这一项。 */
function isPaddedKeyword(text: string): boolean {
  if (/(.)\1{2,}/.test(text)) return true;
  const filler = text.match(/[啊哈呀哦嗯额呃]/g) || [];
  return filler.length >= 3;
}

const TIME_OR_LIGHT = [
  "的时候", "时候", "之后", "以后", "之前", "以前", "期间", "情况下",
  "一下", "一下子", "可以", "然后", "就是", "关于", "相关", "需要", "帮忙",
  "请", "想", "呢", "吧", "嘛", "的", "了", "着", "在", "时", "后", "当", "中", "要", "能", "把", "让", "就", "也", "都", "和", "与", "及", "上",
];

const FEATURE_A = ["一键整理", "案件材料", "案件", "材料"];
const FEATURE_B = ["历史回复", "手机", "历史", "回复"];
const ACTION_A = ["整理", "排序", "顺序", "排好", "排成", "看", "打开"];
const ACTION_B = ["回看", "查看", "打开", "看"];
const ROLE_WORDS = ["接待律师", "主办律师", "接待", "律师", "助理", "律所", "主办"];

function normalizeField(text: string): string {
  return text.replace(/[\s，。、；：,.!！?？“”"'‘’（）()【】\[\]·…—\-]/g, "");
}

function stripTokens(text: string, tokens: string[]): string {
  let rest = normalizeField(text);
  const ordered = [...tokens].sort((a, b) => b.length - a.length);
  let changed = true;
  while (changed && rest) {
    changed = false;
    for (const token of ordered) {
      if (token && rest.includes(token)) {
        rest = rest.split(token).join("");
        changed = true;
      }
    }
  }
  return rest;
}

/** 变体字段如果去掉本题关键词、时间词和「一下」一类轻动词后几乎没有剩下的内容，就还没有写出这一项。 */
function isKeywordShell(text: string, topic: RewriteTopic, field: "situation" | "goal" | "done"): boolean {
  if (topic === "main") return false;
  const feature = topic === "1-01-A" ? FEATURE_A : FEATURE_B;
  const action = topic === "1-01-A" ? ACTION_A : ACTION_B;
  const tokens = field === "situation"
    ? [...TIME_OR_LIGHT, ...feature, ...ROLE_WORDS]
    : [...TIME_OR_LIGHT, ...feature, ...action, ...ROLE_WORDS];
  return stripTokens(text, tokens).length < 2;
}

/** 1-01 变体 A 场景需要的情境时间表达：时、之后、后、的时候等。 */
const SCENE_TIME_A = /时|后|的时候|时候|期间|情况下|之前|以前|当(?!事)/;

/** 1-01 变体 A 场景里，除「当事人交来材料」和时间、角色词之外，允许出现的合理补充情境用词。不含「一下」。 */
const SCENE_EXTRA_A = [
  "整理好", "整理", "排序", "排好", "排成", "按名称", "名称", "顺序",
  "接着查看", "接着看", "继续查看", "继续看", "查看", "看",
  "这些", "那些", "这份", "这批", "该", "此", "的", "了", "着", "把", "要", "能", "让", "好", "就", "再", "来", "去",
  "以便", "方便", "才能", "然后", "接着", "继续", "给", "为", "并", "也", "都", "还",
  "需要", "收到", "拿到",
];

/**
 * 剩下的字如果没有写出这一项，不能算写出了场景、要完成的事或完成标准。
 * 不靠拒绝某一个后接的词，也不靠把剩余字数门槛改成另一个数字。
 */
function writesTheField(text: string, topic: RewriteTopic, field: "situation" | "goal" | "done"): boolean {
  if (topic === "main") return true;
  const dangling = /^(的时候|时候|一下|一下子)/.test(text.replace(/\s/g, ""));
  if (dangling) return false;
  if (field === "situation") {
    if (topic === "1-01-A") {
      if (/^时/.test(text.replace(/\s/g, ""))) return false;
      // 单独「当事人交来材料」一类没有情境时间表达的裸词壳子，不算写出场景。
      // 「当事人」里的「当」不算时间表达，所以这里不用通用的 CIRCUMSTANCE。
      if (!SCENE_TIME_A.test(text)) return false;
      const handover = /当事人.{0,8}(交来|送来|提交|交给).{0,6}材料|(交来|送来|提交)材料/.test(text);
      if (!handover) return false;
      // R-1：写出「当事人交来/送来/提交/交给材料」后，允许补充情境（例如主办律师要接着看、接待律师要把材料整理好）。
      // 不再要求剥掉关键词后什么都不剩；剩下的字必须全部属于本变体情境里的合理补充，
      // 塞进无关词、天气词、测试词、乱码或「一下」仍不算写出场景。
      const rest = stripTokens(text, [
        ...SCENE_EXTRA_A,
        "当事人", "交来", "送来", "提交", "交给", "材料", "案件",
        "之后", "以后", "之前", "以前", "的时候", "时候", "时", "后", "当", "在",
        ...ROLE_WORDS,
      ]);
      return rest.length === 0;
    }
    const framedByKeywords = /手机|历史/.test(text) && /的时候|一下/.test(text);
    if (framedByKeywords) return false;
    const outside = /(在外面|外面接待|办公室以外|办公室之外|不在办公室|离开办公室)/.test(text);
    const contrast = /不在办公室|办公室以外|办公室之外|离开办公室|不在电脑|电脑前/.test(text);
    const usingPhone = /用手机|拿着手机|手机上/.test(text) && /时|后/.test(text);
    return outside && (contrast || usingPhone);
  }
  if (field === "goal") {
    if (topic === "1-01-A") {
      return /把.{0,10}(案件)?材料.{0,12}排好|整理成.{0,16}顺序|排好.{0,16}接着看/.test(text);
    }
    return /这位当事人|同一位当事人/.test(text)
      && /回看|查看/.test(text)
      && /问过什么|问过的|历史回复|(上次|此前).{0,6}回复/.test(text);
  }
  if (topic === "1-01-A") {
    return /抽查.{0,20}(时|后)/.test(text) && /排好|顺序|排成/.test(text)
      || /材料按约定.{0,8}排好/.test(text);
  }
  const opensEarlier = /(能打开|能看到|能回看|可以打开).{0,16}(历史回复|此前的.{0,6}回复|上次的.{0,6}回复)/.test(text);
  const byCheck = /抽查|检查|核对/.test(text);
  const onPhoneForClient = /手机/.test(text) && /该当事人|这位当事人|同一位当事人/.test(text);
  return opensEarlier && (byCheck || onPhoneForClient);
}

function len(s: string): number {
  return s.replace(/\s/g, "").length;
}

export function judgeRewrite(topic: RewriteTopic, fields: RewriteFields): RewriteJudgement {
  const f: RewriteFields = {
    who: (fields.who || "").trim(),
    situation: (fields.situation || "").trim(),
    goal: (fields.goal || "").trim(),
    done: (fields.done || "").trim(),
  };
  const problems: string[] = [];
  const all = f.who + f.situation + f.goal + f.done;

  for (const k of Object.keys(FIELD_LABEL) as (keyof RewriteFields)[]) {
    if (!f[k]) problems.push('「' + FIELD_LABEL[k] + '」还没有写');
  }

  if (f.who) {
    if (len(f.who) < 3 || !ROLE.test(f.who)) {
      problems.push('「谁」没有写出具体的人，例如律所接待律师');
    }
  }
  if (f.situation) {
    const variantScene = topic !== "main" && !CIRCUMSTANCE.test(f.situation);
    if (len(f.situation) < 6 || isPaddedKeyword(f.situation) || variantScene || isKeywordShell(f.situation, topic, "situation") || (topic !== "main" && !writesTheField(f.situation, topic, "situation"))) {
      problems.push('「在什么情况下」只写了关键词，没有写出场景');
    }
  }
  if (f.goal) {
    const variantGoal = topic !== "main" && !GOAL_ACTION.test(f.goal);
    if (len(f.goal) < 6 || isPaddedKeyword(f.goal) || variantGoal || isKeywordShell(f.goal, topic, "goal") || (topic !== "main" && !writesTheField(f.goal, topic, "goal"))) {
      problems.push('「要完成什么」只写了关键词，没有写出要完成的事');
    }
  }
  if (f.done) {
    if (len(f.done) < 6 || isPaddedKeyword(f.done) || isKeywordShell(f.done, topic, "done") || (topic !== "main" && !writesTheField(f.done, topic, "done"))) {
      problems.push('「怎样算完成」只写了关键词，没有写出完成标准');
    } else if (VAGUE_DONE.test(f.done)) {
      problems.push('「怎样算完成」写成了“优化体验”一类说法，别人无法检查');
    } else if (!CHECKABLE.test(f.done)) {
      problems.push('「怎样算完成」没有写成可以检查的标准，例如抽查时能否拿到约定内容');
    }
  }

  if (SOLUTION_AS_NEED.test(all)) {
    problems.push('把对方提出的做法（例如“加个导出按钮”）写成了需求本身');
  }
  if (GUESS_AS_CAUSE.test(all)) {
    problems.push('把工程师未验证的猜测“提示词太长”写成了问题');
  }

  if (topic === "main") {
    const scope = f.situation + f.goal + f.done;
    if (!/导出/.test(scope) || !/咨询记录|记录/.test(scope)) {
      problems.push('改写没有对上本题：接待律师要把咨询记录导出来，交给主办律师核对');
    }
  } else {
    if (EXPORT_TOPIC.test(all)) {
      problems.push('这道变体不重复正题“导出咨询记录”的情境，请按当前变体的原话改写');
    }
    if (topic === "1-01-A") {
      if (!/材料/.test(all)) {
        problems.push('改写没有对上这道变体：接待律师要把当事人交来的案件材料整理好');
      } else if (!/排|顺序|整理/.test(f.goal + f.done)) {
        problems.push('“要完成什么”或“怎样算完成”没有写出把材料按名称排好');
      }
    } else if (topic === "1-01-B") {
      const outside = /手机|外面|办公室以外|不在办公室|办公室之外|离开办公室/;
      const history = /历史|上次|此前|回看|之前|以前/;
      if (!outside.test(all) || !history.test(all)) {
        problems.push('改写没有对上这道变体：接待律师在外面时要回看这位当事人上次的回复');
      } else if (!/回复|问过|历史/.test(f.goal + f.done)) {
        problems.push('“要完成什么”或“怎样算完成”没有写出回看历史回复');
      }
    }
  }

  return { ok: problems.length === 0, problems, reason: problems.join("；") };
}
