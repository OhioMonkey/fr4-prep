// FR IV practice — problem bank. Every category builds a pool of items:
// { q: "nous ___", tag: "(voyager)", answers: [...], full: "nous voyageons", rule: "...", prefixes: [...] }

const SUBJ = [
  { s: "je", i: 0 }, { s: "tu", i: 1 }, { s: "il", i: 2 }, { s: "elle", i: 2 }, { s: "on", i: 2 },
  { s: "nous", i: 3 }, { s: "vous", i: 4 }, { s: "ils", i: 5 }, { s: "elles", i: 5 },
];
const VOWEL = /^[aâàeéèêëiîïoôuûyh]/i;
const pick = (a) => a[Math.floor(Math.random() * a.length)];
const pickSubj = (i) => pick(SUBJ.filter((x) => x.i === i));

function subjFor(s, verb) {
  return s === "je" && VOWEL.test(verb) ? "j'" : s;
}
function joinSubj(s, verb) {
  const sub = subjFor(s, verb);
  return sub.endsWith("'") ? sub + verb : sub + " " + verb;
}

/* ---------------- Spelling-change ("boot") verbs ---------------- */
const BOOT_RULES = {
  ger: "-GER: only nous changes. Keep an e before o so the g stays soft: nous -geons.",
  cer: "-CER: only nous changes. c → ç before o: nous -çons.",
  yer: "-YER: y → i in je, tu, il, ils (the boot). Nous and vous keep the y.",
  e: "e → è in je, tu, il, ils (the boot). Nous and vous keep a plain e.",
  é: "é → è in je, tu, il, ils (the boot). Nous and vous keep é.",
  dbl: "Double the consonant in je, tu, il, ils (the boot). Nous and vous keep one.",
};
const BOOT_VERBS = [
  ["voyager", "ger"], ["manger", "ger"], ["nager", "ger"], ["partager", "ger"], ["changer", "ger"],
  ["bouger", "ger"], ["ranger", "ger"], ["plonger", "ger"], ["mélanger", "ger"], ["corriger", "ger"],
  ["commencer", "cer"], ["lancer", "cer"], ["placer", "cer"], ["avancer", "cer"], ["prononcer", "cer"],
  ["annoncer", "cer"], ["remplacer", "cer"], ["effacer", "cer"],
  ["envoyer", "yer"], ["nettoyer", "yer"], ["employer", "yer"], ["essayer", "yer"], ["payer", "yer"],
  ["ennuyer", "yer"], ["appuyer", "yer"], ["tutoyer", "yer"],
  ["acheter", "e"], ["lever", "e"], ["mener", "e"], ["promener", "e"], ["amener", "e"],
  ["emmener", "e"], ["enlever", "e"], ["peser", "e"],
  ["préférer", "é"], ["espérer", "é"], ["répéter", "é"], ["célébrer", "é"], ["considérer", "é"],
  ["posséder", "é"], ["compléter", "é"], ["suggérer", "é"],
  ["appeler", "dbl"], ["rappeler", "dbl"], ["épeler", "dbl"], ["renouveler", "dbl"],
  ["jeter", "dbl"], ["rejeter", "dbl"], ["projeter", "dbl"], ["feuilleter", "dbl"],
];
const END = ["e", "es", "e", "ons", "ez", "ent"];
const BOOT_IDX = [0, 1, 2, 5];

// returns array of 6 arrays of accepted forms
function conjER(inf, type) {
  const stem = inf.slice(0, -2);
  return END.map((e, i) => {
    const boot = BOOT_IDX.includes(i);
    if (type === "ger" && i === 3) return [stem + "eons"];
    if (type === "cer" && i === 3) return [stem.slice(0, -1) + "çons"];
    if (!boot) return [stem + e];
    if (type === "yer") {
      const f = stem.slice(0, -1) + "i" + e;
      return inf === "payer" || inf === "essayer" ? [f, stem + e] : [f];
    }
    if (type === "e") { const k = stem.lastIndexOf("e"); return [stem.slice(0, k) + "è" + stem.slice(k + 1) + e]; }
    if (type === "é") { const k = stem.lastIndexOf("é"); return [stem.slice(0, k) + "è" + stem.slice(k + 1) + e]; }
    if (type === "dbl") return [stem + stem.slice(-1) + e];
    return [stem + e];
  });
}

function buildBoot() {
  const out = [];
  for (const [inf, type] of BOOT_VERBS) {
    const forms = conjER(inf, type);
    for (let i = 0; i < 6; i++) {
      const sj = pickSubj(i);
      const v = forms[i][0];
      const sub = subjFor(sj.s, v);
      out.push({
        q: (sub.endsWith("'") ? sub : sub + " ") + "___",
        tag: inf,
        answers: forms[i],
        full: joinSubj(sj.s, v),
        rule: BOOT_RULES[type] + (forms[i].length > 1 ? " (Both spellings are accepted for " + inf + ".)" : ""),
        prefixes: [sub.endsWith("'") ? sub : sub + " "],
      });
    }
  }
  return out;
}

/* ---------------- Être, avoir, faire, aller ---------------- */
const IRR = {
  être: ["suis", "es", "est", "sommes", "êtes", "sont"],
  avoir: ["ai", "as", "a", "avons", "avez", "ont"],
  faire: ["fais", "fais", "fait", "faisons", "faites", "font"],
  aller: ["vais", "vas", "va", "allons", "allez", "vont"],
};
const IRR_RULE = {
  être: "être: suis, es, est, sommes, êtes, sont",
  avoir: "avoir: ai, as, a, avons, avez, ont",
  faire: "faire: fais, fais, fait, faisons, faites, font",
  aller: "aller: vais, vas, va, allons, allez, vont",
};
// sentences where the verb is GIVEN
const IRR_SENT = [
  ["Nous ___ en retard pour le cours.", "être", 3], ["Vous ___ très gentils.", "être", 4],
  ["Mes parents ___ au travail.", "être", 5], ["Tu ___ prêt ?", "être", 1], ["Je ___ fatigué ce soir.", "être", 0],
  ["Marie ___ ma meilleure amie.", "être", 2], ["Nous ___ trois enfants dans la famille.", "avoir", 3],
  ["Vous ___ un stylo ?", "avoir", 4], ["Ils ___ une nouvelle voiture.", "avoir", 5], ["J'___ un examen demain.", "avoir", 0],
  ["Tu ___ un frère ou une sœur ?", "avoir", 1], ["Mon chien ___ trois ans.", "avoir", 2],
  ["Nous ___ nos devoirs ensemble.", "faire", 3], ["Vous ___ du sport le week-end ?", "faire", 4],
  ["Elles ___ un gâteau pour la fête.", "faire", 5], ["Je ___ mon lit le matin.", "faire", 0],
  ["Qu'est-ce que tu ___ ce soir ?", "faire", 1], ["Mon père ___ la cuisine.", "faire", 2],
  ["Nous ___ au cinéma samedi.", "aller", 3], ["Vous ___ à la plage cet été ?", "aller", 4],
  ["Mes amis ___ au concert.", "aller", 5], ["Je ___ à l'école à pied.", "aller", 0],
  ["Tu ___ bien ?", "aller", 1], ["Elle ___ chez le médecin.", "aller", 2],
  ["Les élèves ___ dans la classe.", "être", 5], ["Paul et toi, vous ___ quel âge ?", "avoir", 4],
  ["Les filles ___ une promenade.", "faire", 5], ["Ma sœur et moi, nous ___ à Paris.", "aller", 3],
  ["Vous ___ trop de bruit !", "faire", 4], ["Ils ___ en vacances.", "être", 5],
];
// verb NOT given: pick être, avoir, faire or aller (exam part 7)
const IRR_CHOOSE = [
  ["Il ___ très beau aujourd'hui.", ["fait"], "Weather → faire: il fait beau."],
  ["J'___ faim, on mange ?", ["ai"], "Feelings/needs → avoir: avoir faim."],
  ["Nous ___ à la bibliothèque après les cours.", ["allons"], "Going somewhere → aller."],
  ["Ils ___ contents de te voir.", ["sont"], "Describing a state with an adjective → être."],
  ["Vous ___ du ski chaque hiver ?", ["faites"], "Activities → faire du ski. Vous faites (never « faisez »)."],
  ["Tu ___ quel âge ?", ["as"], "Age → avoir: tu as 16 ans."],
  ["Elle ___ médecin.", ["est"], "Profession → être."],
  ["Je ___ partir dans cinq minutes.", ["vais"], "Futur proche → aller + infinitive."],
  ["Mes cousins ___ du camping.", ["font"], "faire du camping. Ils font."],
  ["On ___ souvent au parc.", ["va"], "on = il form: on va."],
  ["Vous ___ raison !", ["avez"], "avoir raison."],
  ["Nous ___ très occupés cette semaine.", ["sommes"], "être occupé."],
  ["Je ___ la vaisselle après le dîner.", ["fais"], "faire la vaisselle."],
  ["Elles ___ peur des araignées.", ["ont"], "avoir peur de."],
  ["Comment ___-vous ?", ["allez"], "Comment allez-vous ? → aller."],
  ["Il ___ froid dehors, mets ton manteau.", ["fait"], "Weather → faire."],
  ["Tu ___ en train de lire ?", ["es"], "être en train de + infinitive."],
  ["Ils ___ besoin d'aide.", ["ont"], "avoir besoin de."],
  ["Nous ___ une fête samedi.", ["faisons"], "faire une fête. Nous faisons."],
  ["Je ___ d'accord avec toi.", ["suis"], "être d'accord."],
  ["Ça ___ ?", ["va"], "Ça va → aller."],
  ["Vous ___ fatigués ?", ["êtes"], "être + adjective. Vous êtes."],
  ["Mon frère ___ mal à la tête.", ["a"], "avoir mal à."],
  ["Les enfants ___ à l'école en bus.", ["vont"], "aller à. Ils vont."],
];
function buildIrr() {
  const out = [];
  for (const v in IRR) {
    for (let i = 0; i < 6; i++) {
      const sj = pickSubj(i), f = IRR[v][i], sub = subjFor(sj.s, f);
      out.push({ q: (sub.endsWith("'") ? sub : sub + " ") + "___", tag: v, answers: [f], full: joinSubj(sj.s, f), rule: IRR_RULE[v], prefixes: [sub.endsWith("'") ? sub : sub + " "] });
    }
  }
  for (const [s, v, i] of IRR_SENT) {
    const f = IRR[v][i];
    out.push({ q: s, tag: v, answers: [f], full: s.replace("___", f), rule: IRR_RULE[v] });
  }
  for (const [s, a, r] of IRR_CHOOSE) {
    out.push({ q: s, tag: "être, avoir, faire ou aller ?", answers: a, full: s.replace("___", a[0]), rule: r });
  }
  return out;
}

/* ---------------- Expressions with faire / avoir / être / aller ---------------- */
const EXPR = [
  ["J'___ soif.", "ai", "avoir soif"], ["Il ___ du vélo le dimanche.", "fait", "faire du vélo"],
  ["Tu ___ raison.", "as", "avoir raison"], ["Nous ___ la cuisine ce soir.", "faisons", "faire la cuisine"],
  ["Elles ___ peur des chiens.", "ont", "avoir peur de"], ["Vous ___ les courses aujourd'hui ?", "faites", "faire les courses"],
  ["Il ___ beau ce matin.", "fait", "il fait beau"], ["J'___ besoin d'un stylo.", "ai", "avoir besoin de"],
  ["Ils ___ sommeil après le match.", "ont", "avoir sommeil"], ["Tu ___ envie de sortir ?", "as", "avoir envie de"],
  ["Je ___ attention en classe.", "fais", "faire attention"], ["Nous ___ chaud dans cette salle.", "avons", "avoir chaud"],
  ["Mon frère ___ seize ans.", "a", "avoir … ans"], ["Vous ___ de la chance !", "avez", "avoir de la chance"],
  ["On ___ la queue devant le cinéma.", "fait", "faire la queue"], ["Elle ___ mal au ventre.", "a", "avoir mal à"],
  ["Je ___ une promenade au parc.", "fais", "faire une promenade"], ["Ils ___ honte de leur erreur.", "ont", "avoir honte de"],
  ["Il ___ du soleil aujourd'hui.", "fait", "il fait du soleil"], ["Tu ___ tort, c'est faux.", "as", "avoir tort"],
  ["Nous ___ la fête samedi soir.", "faisons", "faire la fête"], ["Elle ___ du sport tous les jours.", "fait", "faire du sport"],
  ["Vous ___ faim ?", "avez", "avoir faim"], ["Je ___ la vaisselle.", "fais", "faire la vaisselle"],
  ["Il ___ nuit, rentrons.", "fait", "il fait nuit"], ["Tu ___ la connaissance de mes parents.", "fais", "faire la connaissance de"],
  ["Elles ___ de la natation.", "font", "faire de la natation"], ["On ___ hâte de partir en vacances.", "a", "avoir hâte de"],
  ["Nous ___ du ski en janvier.", "faisons", "faire du ski"], ["J'___ froid aux mains.", "ai", "avoir froid"],
  ["Ils ___ l'air fatigués.", "ont", "avoir l'air"], ["Vous ___ vos devoirs ?", "faites", "faire ses devoirs"],
  ["Il ___ mauvais, il pleut.", "fait", "il fait mauvais"],
  ["Je ___ d'accord avec vous.", "suis", "être d'accord"], ["Nous ___ en train de manger.", "sommes", "être en train de"],
  ["Elle ___ à l'heure aujourd'hui.", "est", "être à l'heure"], ["Ils ___ en retard.", "sont", "être en retard"],
  ["Ça ___ très bien, merci.", "va", "ça va"], ["Cette robe te ___ bien.", "va", "aller bien à quelqu'un"],
  ["Vous ___ du bruit !", "faites", "faire du bruit"], ["Il ___ 30 degrés.", "fait", "il fait + température"],
  ["Elles ___ de la peine.", "ont", "avoir de la peine"], ["Je ___ un tour en ville.", "fais", "faire un tour"],
  ["Nous ___ besoin de vacances.", "avons", "avoir besoin de"], ["Tu ___ la grasse matinée le dimanche ?", "fais", "faire la grasse matinée"],
];
function buildExpr() {
  return EXPR.map(([s, a, r]) => ({ q: s, tag: "faire, avoir, être ou aller ?", answers: [a], full: s.replace("___", a), rule: "Expression: " + r + "." }));
}

/* ---------------- Futur proche ---------------- */
const FP = [
  ["Ce soir, nous ___ un film.", 3, "regarder"], ["Demain, je ___ mes grands-parents.", 0, "voir"],
  ["Tu ___ à quelle heure ?", 1, "partir"], ["Elle ___ ses devoirs après le dîner.", 2, "finir"],
  ["Vous ___ en France cet été ?", 4, "voyager"], ["Ils ___ une pizza.", 5, "commander"],
  ["Le week-end prochain, on ___ au foot.", 2, "jouer"], ["Je ___ pour l'examen.", 0, "étudier"],
  ["Nous ___ le bus.", 3, "prendre"], ["Les filles ___ une fête.", 5, "organiser"],
  ["Tu ___ quoi ce week-end ?", 1, "faire"], ["Il ___ en retard.", 2, "être"],
  ["Vous ___ beaucoup de devoirs.", 4, "avoir"], ["Je ___ à la piscine.", 0, "aller"],
  ["Mes parents ___ une nouvelle maison.", 5, "acheter"], ["Nous ___ tard ce soir.", 3, "dormir"],
];
const FP_REFL = [
  ["Demain, je ___ à six heures.", 0, "me lever", "lever"], ["Tu ___ avant de sortir ?", 1, "te doucher", "doucher"],
  ["Nous ___ au parc.", 3, "nous promener", "promener"], ["Ils ___ tôt ce soir.", 5, "se coucher", "coucher"],
  ["Elle ___ pour la fête.", 2, "s'habiller", "habiller"], ["Vous ___ si vous êtes en retard.", 4, "vous dépêcher", "dépêcher"],
];
function buildFP() {
  const out = FP.map(([s, i, inf]) => {
    const a = IRR.aller[i] + " " + inf;
    return { q: s, tag: inf + " → futur proche", answers: [a], full: s.replace("___", a), rule: "Futur proche = aller (conjugated) + infinitive: " + IRR.aller[i] + " " + inf + "." };
  });
  for (const [s, i, refl, base] of FP_REFL) {
    const a = IRR.aller[i] + " " + refl;
    out.push({ q: s, tag: "se " + base + " → futur proche", answers: [a], full: s.replace("___", a), rule: "With a reflexive verb, the pronoun goes before the infinitive and matches the subject: " + a + "." });
  }
  // quick generated drill
  const infs = ["manger", "parler", "sortir", "lire", "chanter", "travailler", "écrire", "nager"];
  for (const inf of infs) {
    const i = Math.floor(Math.random() * 6), sj = pickSubj(i), a = IRR.aller[i] + " " + inf;
    out.push({ q: sj.s + " ___", tag: inf + " → futur proche", answers: [a], full: sj.s + " " + a, rule: "aller (" + IRR.aller[i] + ") + infinitive.", prefixes: [sj.s + " "] });
  }
  return out;
}

/* ---------------- Question words ---------------- */
const QW = [
  ["___ coûte ce livre ?", ["Combien"], "Price or quantity → combien."],
  ["___ habites-tu ? — À Lyon.", ["Où"], "Place → où (with the accent: ou = or)."],
  ["___ arrives-tu ? — Demain matin.", ["Quand"], "Time → quand."],
  ["___ vas-tu à l'école ? — En bus.", ["Comment"], "Manner → comment."],
  ["___ pleures-tu ? — Parce que je suis triste.", ["Pourquoi"], "Reason → pourquoi (answer: parce que)."],
  ["___ t'a appelé ? — Ma mère.", ["Qui"], "Person as subject → qui."],
  ["___ fais-tu ce soir ?", ["Que"], "Thing, with inversion → que."],
  ["___ tu fais ce soir ?", ["Qu'est-ce que"], "Thing, without inversion → qu'est-ce que."],
  ["___ de frères as-tu ?", ["Combien"], "combien de + noun."],
  ["D'___ viens-tu ?", ["où"], "d'où = from where."],
  ["___ s'appelle ton prof ?", ["Comment"], "Comment s'appelle… = what is … called."],
  ["___ part le train ? — À 8 h.", ["Quand", "À quelle heure"], "Time → quand / à quelle heure."],
  ["___ est-ce que tu ris ?", ["Pourquoi"], "Reason → pourquoi."],
  ["Avec ___ vas-tu au cinéma ?", ["qui"], "After a preposition, a person → qui."],
  ["___ est-ce que vous habitez ?", ["Où"], "Place → où."],
  ["___ se passe ?", ["Qu'est-ce qui"], "Thing as subject → qu'est-ce qui."],
  ["___ cherches-tu ? — Mon portable.", ["Que"], "Thing as object, inversion → que."],
  ["___ est ce garçon ?", ["Qui"], "Person → qui."],
  ["___ de temps faut-il ?", ["Combien"], "combien de temps."],
  ["___ est-ce que le film commence ?", ["Quand"], "Time → quand."],
  ["___ allez-vous ? — Très bien, merci.", ["Comment"], "Comment allez-vous ?"],
  ["___ est-ce qu'il ne vient pas ?", ["Pourquoi"], "Reason → pourquoi."],
  ["___ as-tu vu au parc ? — Julie.", ["Qui"], "Person as object → qui."],
  ["___ est-ce que tu manges ? — Une pomme.", ["Qu'est-ce que", "Que"], "Thing → qu'est-ce que."],
  ["___ sont mes clés ?", ["Où"], "Place → où."],
  ["___ ça s'écrit ?", ["Comment"], "Manner → comment."],
  ["À ___ penses-tu ? — À mon frère.", ["qui"], "Person after à → à qui."],
  ["De ___ parles-tu ? — De mon voyage.", ["quoi"], "Thing after a preposition → quoi."],
  ["___ d'élèves y a-t-il ?", ["Combien"], "combien de + noun."],
  ["___ est-ce que tu as choisi ce cours ?", ["Pourquoi"], "Reason → pourquoi."],
];
function buildQW() {
  return QW.map(([s, a, r]) => ({ q: s, tag: "mot interrogatif", answers: a, full: s.replace("___", a[0]), rule: r, cap: true }));
}

/* ---------------- Quel / lequel ---------------- */
const QL = [
  ["___ heure est-il ?", "Quelle", "heure is feminine singular → quelle."],
  ["___ livres préfères-tu ?", "Quels", "livres: masculine plural → quels."],
  ["___ est ton film préféré ?", "Quel", "film: masculine singular → quel."],
  ["___ chaussures vas-tu mettre ?", "Quelles", "chaussures: feminine plural → quelles."],
  ["___ belle maison !", "Quelle", "Exclamation too: maison is feminine → quelle."],
  ["___ sont tes couleurs préférées ?", "Quelles", "couleurs: feminine plural → quelles."],
  ["___ âge as-tu ?", "Quel", "âge is masculine → quel."],
  ["Dans ___ ville habites-tu ?", "quelle", "ville: feminine → quelle."],
  ["___ temps fait-il ?", "Quel", "temps: masculine → quel."],
  ["___ sports fais-tu ?", "Quels", "sports: masculine plural → quels."],
  ["De ces deux robes, ___ préfères-tu ?", "laquelle", "Replaces robe (fem. sing.) → laquelle."],
  ["Parmi tes amis, ___ sont les plus drôles ?", "lesquels", "Replaces amis (masc. pl.) → lesquels."],
  ["J'ai deux stylos. ___ veux-tu ?", "Lequel", "Replaces stylo (masc. sing.) → lequel."],
  ["Il y a trois chansons. ___ aimes-tu ?", "Lesquelles", "Replaces chansons (fem. pl.) → lesquelles."],
  ["Tu as vu ces films ? ___ ?", "Lesquels", "Replaces films (masc. pl.) → lesquels."],
  ["Voici deux pommes. ___ veux-tu ?", "Laquelle", "Replaces pomme (fem. sing.) → laquelle."],
  ["___ est ton adresse ?", "Quelle", "adresse: feminine → quelle."],
  ["___ jours as-tu cours ?", "Quels", "jours: masculine plural → quels."],
  ["De tous ces gâteaux, ___ est le meilleur ?", "lequel", "Replaces gâteau (masc. sing.) → lequel."],
  ["___ idée géniale !", "Quelle", "idée: feminine → quelle."],
  ["Parmi ces filles, ___ est ta sœur ?", "laquelle", "Replaces fille (fem. sing.) → laquelle."],
  ["___ matières aimes-tu ?", "Quelles", "matières: feminine plural → quelles."],
];
function buildQL() {
  return QL.map(([s, a, r]) => ({ q: s, tag: "quel ou lequel ?", answers: [a], full: s.replace("___", a), rule: r, cap: true }));
}

/* ---------------- Forming questions (inversion / est-ce que) ---------------- */
const INV = [
  ["Tu aimes le chocolat.", "Aimes-tu le chocolat ?", "Verb-hyphen-pronoun."],
  ["Il va au cinéma.", "Va-t-il au cinéma ?", "Vowel meets vowel → add -t-."],
  ["Elle parle anglais.", "Parle-t-elle anglais ?", "-e + elle → parle-t-elle."],
  ["Vous êtes prêts.", "Êtes-vous prêts ?", "Verb-hyphen-pronoun."],
  ["Ils ont faim.", "Ont-ils faim ?", "Ends in t already → no extra -t-."],
  ["On mange maintenant.", "Mange-t-on maintenant ?", "-e + on → -t-."],
  ["Il a un chien.", "A-t-il un chien ?", "a + il → a-t-il."],
  ["Nous partons demain.", "Partons-nous demain ?", "Verb-hyphen-pronoun."],
  ["Elle achète du pain.", "Achète-t-elle du pain ?", "-e + elle → -t-."],
  ["Tu te lèves tôt.", "Te lèves-tu tôt ?", "Reflexive pronoun stays in front: te lèves-tu."],
  ["Il fait froid.", "Fait-il froid ?", "Ends in t → no extra -t-."],
  ["Elles vont à Paris.", "Vont-elles à Paris ?", "Verb-hyphen-pronoun."],
  ["Marie aime le sport.", "Marie aime-t-elle le sport ?", "Noun subject stays, add the matching pronoun: Marie aime-t-elle."],
  ["Paul joue au foot.", "Paul joue-t-il au foot ?", "Noun subject + pronoun: Paul joue-t-il."],
  ["Tes parents travaillent ici.", "Tes parents travaillent-ils ici ?", "Noun subject + ils."],
  ["Tu vas où ?", "Où vas-tu ?", "Question word first, then inversion."],
  ["Il arrive quand ?", "Quand arrive-t-il ?", "Question word first, then inversion with -t-."],
  ["Vous vous appelez comment ?", "Comment vous appelez-vous ?", "Reflexive pronoun before the verb, subject after."],
  ["Elle envoie un message.", "Envoie-t-elle un message ?", "-e + elle → -t-."],
  ["Tu préfères le thé.", "Préfères-tu le thé ?", "Verb-hyphen-pronoun."],
];
const ECQ = [
  ["Tu aimes le chocolat.", "Est-ce que tu aimes le chocolat ?"],
  ["Il arrive demain.", "Est-ce qu'il arrive demain ?"],
  ["Elle vient avec nous.", "Est-ce qu'elle vient avec nous ?"],
  ["Vous avez faim.", "Est-ce que vous avez faim ?"],
  ["Ils font du sport.", "Est-ce qu'ils font du sport ?"],
  ["On va au parc.", "Est-ce qu'on va au parc ?"],
];
function buildInv() {
  const out = INV.map(([s, a, r]) => ({ q: s, tag: "→ inversion", answers: [a], full: a, rule: r, cap: true, long: true }));
  for (const [s, a] of ECQ) out.push({ q: s, tag: "→ est-ce que", answers: [a], full: a, rule: "Est-ce que + statement. Before a vowel: est-ce qu'.", cap: true, long: true });
  return out;
}

/* ---------------- Reflexive verbs ---------------- */
// [base, type, mode]  mode: "" normal, "recip" plural-only direct, "recipi" plural-only indirect (no agreement)
const REFL = [
  ["lever", "e"], ["promener", "e"], ["appeler", "dbl"], ["laver", ""], ["réveiller", ""], ["coucher", ""],
  ["habiller", ""], ["dépêcher", ""], ["amuser", ""], ["ennuyer", "yer"], ["inquiéter", "é"], ["préparer", ""],
  ["maquiller", ""], ["reposer", ""], ["doucher", ""], ["arrêter", ""], ["installer", ""], ["fâcher", ""],
  ["énerver", ""], ["occuper", ""], ["baigner", ""], ["fiancer", "cer"], ["marier", ""],
  ["disputer", "", "recip"], ["rencontrer", "", "recip"], ["embrasser", "", "recip"], ["retrouver", "", "recip"],
  ["parler", "", "recipi"], ["téléphoner", "", "recipi"],
];
const RPRON = ["me", "te", "se", "nous", "vous", "se"];
function rp(i, next) {
  const p = RPRON[i];
  return (i === 0 || i === 1 || i === 2 || i === 5) && VOWEL.test(next) ? p[0] + "'" + next : p + " " + next;
}
function buildReflPres() {
  const out = [];
  for (const [base, type, mode] of REFL) {
    const forms = conjER(base, type);
    const idxs = mode ? [3, 4, 5] : [0, 1, 2, 3, 4, 5];
    for (const i of idxs) {
      const sj = pickSubj(i), a = forms[i].map((f) => rp(i, f));
      out.push({
        q: sj.s + " ___", tag: (VOWEL.test(base) ? "s'" : "se ") + base, answers: a, full: sj.s + " " + a[0],
        rule: "Reflexive pronoun matches the subject (me, te, se, nous, vous, se) and drops its e before a vowel." + (type ? " " + BOOT_RULES[type] : ""),
        prefixes: [sj.s + " "],
      });
    }
  }
  return out;
}
const ETRE = IRR.être;
const PC_SUBJ = [
  { s: "je", note: "fém.", i: 0, f: 1, p: 0 }, { s: "je", note: "masc.", i: 0, f: 0, p: 0 },
  { s: "tu", note: "fém.", i: 1, f: 1, p: 0 }, { s: "tu", note: "masc.", i: 1, f: 0, p: 0 },
  { s: "il", i: 2, f: 0, p: 0 }, { s: "elle", i: 2, f: 1, p: 0 }, { s: "Marie", i: 2, f: 1, p: 0 },
  { s: "nous", note: "masc.", i: 3, f: 0, p: 1 }, { s: "nous", note: "fém.", i: 3, f: 1, p: 1 },
  { s: "vous", note: "pluriel, fém.", i: 4, f: 1, p: 1 }, { s: "vous", note: "pluriel, masc.", i: 4, f: 0, p: 1 },
  { s: "ils", i: 5, f: 0, p: 1 }, { s: "elles", i: 5, f: 1, p: 1 },
  { s: "Paul et Marc", i: 5, f: 0, p: 1 }, { s: "Julie et Léa", i: 5, f: 1, p: 1 },
];
function buildReflPC() {
  const out = [];
  for (const [base, , mode] of REFL) {
    const pool = PC_SUBJ.filter((x) => !mode || x.p);
    const chosen = pool.sort(() => Math.random() - 0.5).slice(0, mode ? 4 : 6);
    for (const sj of chosen) {
      let pp = base.slice(0, -2) + "é";
      if (mode !== "recipi") pp += (sj.f ? "e" : "") + (sj.p ? "s" : "");
      const a = rp(sj.i, ETRE[sj.i] + " " + pp);
      const agree = mode === "recipi"
        ? "No agreement: parler/téléphoner à quelqu'un → the pronoun is an indirect object."
        : "Agree with the subject: " + (sj.f ? "feminine +e" : "masculine") + (sj.p ? ", plural +s" : "") + ".";
      out.push({
        q: sj.s + " ___", note: sj.note, tag: (VOWEL.test(base) ? "s'" : "se ") + base + " → passé composé",
        answers: [a], full: sj.s + " " + a,
        rule: "Reflexives always take être. " + agree, prefixes: [sj.s.toLowerCase() + " "],
      });
    }
  }
  // agreement traps
  const TRAPS = [
    ["Elle s'est ___ les mains.", "lavé", "laver", "Direct object after the verb (les mains) → no agreement."],
    ["Elles se sont ___ au téléphone hier.", "parlé", "parler", "parler à → indirect object → no agreement."],
    ["Elle s'est ___ ce matin.", "lavée", "laver", "No object after → agrees with elle: lavée."],
    ["Ils se sont ___ toute la soirée.", "téléphoné", "téléphoner", "téléphoner à → no agreement."],
    ["Marie s'est ___ les dents.", "brossé", "brosser", "Direct object (les dents) after → no agreement."],
    ["Julie et Léa se sont ___ au café.", "rencontrées", "rencontrer", "rencontrer quelqu'un → direct → agrees: rencontrées."],
    ["Nous (fém.) nous sommes ___ tôt.", "levées", "lever", "Agrees with nous (fém. pl.)."],
    ["Ma sœur s'est ___ les cheveux.", "lavé", "laver", "Direct object after → no agreement."],
    ["Paul et Léa se sont ___ hier.", "mariés", "marier", "Mixed group → masculine plural."],
    ["Elles se sont ___ pour la fête.", "habillées", "habiller", "Agrees with elles: habillées."],
    ["Tu (fém.) t'es ___ ?", "réveillée", "réveiller", "Agrees with tu (fém.): réveillée."],
    ["Elles se sont ___ des messages.", "envoyé", "envoyer", "envoyer à → indirect + direct object (des messages) → no agreement."],
  ];
  for (const [s, a, inf, r] of TRAPS) out.push({ q: s, tag: inf + " (participe passé)", answers: [a], full: s.replace("___", a), rule: r });
  return out;
}

/* ---------------- Feminine adjectives ---------------- */
const ADJ = [
  ["heureux", "heureuse"], ["sérieux", "sérieuse"], ["curieux", "curieuse"], ["ennuyeux", "ennuyeuse"], ["généreux", "généreuse"],
  ["paresseux", "paresseuse"], ["courageux", "courageuse"], ["nerveux", "nerveuse"], ["amoureux", "amoureuse"], ["jaloux", "jalouse"],
  ["actif", "active"], ["sportif", "sportive"], ["naïf", "naïve"], ["neuf", "neuve"], ["vif", "vive"], ["créatif", "créative"],
  ["attentif", "attentive"], ["pensif", "pensive"], ["premier", "première"], ["dernier", "dernière"], ["cher", "chère"],
  ["fier", "fière"], ["étranger", "étrangère"], ["léger", "légère"], ["gentil", "gentille"], ["bon", "bonne"],
  ["mignon", "mignonne"], ["ancien", "ancienne"], ["italien", "italienne"], ["canadien", "canadienne"], ["cruel", "cruelle"],
  ["naturel", "naturelle"], ["ponctuel", "ponctuelle"], ["intellectuel", "intellectuelle"], ["muet", "muette"], ["net", "nette"],
  ["violet", "violette"], ["complet", "complète"], ["inquiet", "inquiète"], ["discret", "discrète"], ["secret", "secrète"],
  ["blanc", "blanche"], ["franc", "franche"], ["sec", "sèche"], ["frais", "fraîche"], ["long", "longue"], ["doux", "douce"],
  ["faux", "fausse"], ["roux", "rousse"], ["beau", "belle"], ["nouveau", "nouvelle"], ["vieux", "vieille"], ["fou", "folle"],
  ["mou", "molle"], ["gros", "grosse"], ["bas", "basse"], ["épais", "épaisse"], ["gras", "grasse"], ["public", "publique"],
  ["grec", "grecque"], ["favori", "favorite"], ["menteur", "menteuse"], ["travailleur", "travailleuse"], ["créateur", "créatrice"],
  ["conservateur", "conservatrice"], ["meilleur", "meilleure"], ["poli", "polie"], ["joli", "jolie"], ["petit", "petite"],
  ["fatigué", "fatiguée"], ["triste", "triste"], ["jeune", "jeune"], ["timide", "timide"], ["aimable", "aimable"],
  ["bavard", "bavarde"], ["gris", "grise"], ["anglais", "anglaise"], ["européen", "européenne"], ["bref", "brève"],
];
function adjRule(m, f) {
  if (m === f) return "Already ends in -e → no change.";
  if (m.endsWith("eux")) return "-eux → -euse.";
  if (m.endsWith("if") || m.endsWith("f")) return m === "bref" ? "Irregular: bref → brève." : "-f → -ve.";
  if (m.endsWith("er")) return "-er → -ère (accent grave).";
  if (["complet", "inquiet", "discret", "secret"].includes(m)) return "Exception: -et → -ète (not -ette).";
  if (/(el|en|on|et|il)$/.test(m)) return "Double the consonant + e: -el → -elle, -en → -enne, -on → -onne, -et → -ette.";
  if (m.endsWith("eur")) return f.endsWith("rice") ? "-teur → -trice." : "-eur → -euse (meilleur, intérieur… just add e).";
  if (["blanc", "franc", "sec", "frais"].includes(m)) return "Irregular: memorize it.";
  if (/(as|os|ais)$/.test(m) && f.endsWith("sse")) return "Double the s + e.";
  if (["beau", "nouveau", "vieux", "fou", "mou"].includes(m)) return "Irregular: beau → belle, nouveau → nouvelle, vieux → vieille, fou → folle.";
  return "Irregular or add -e.";
}
const ADJ_FRAMES_S = ["Ma sœur est très ___.", "Cette fille est ___.", "Elle est vraiment ___.", "Ma prof est ___."];
const ADJ_FRAMES_P = ["Mes amies sont ___.", "Ces filles sont ___.", "Elles sont ___."];
const ADJ_PERSON = new Set(["heureux","sérieux","curieux","ennuyeux","généreux","paresseux","courageux","nerveux","amoureux","jaloux","actif","sportif","naïf","créatif","attentif","pensif","fier","étranger","gentil","mignon","canadien","italien","cruel","ponctuel","intellectuel","discret","inquiet","franc","roux","beau","vieux","fou","menteur","travailleur","créateur","conservateur","poli","joli","petit","fatigué","triste","jeune","timide","aimable","bavard","anglais","européen"]);
function buildAdj() {
  const out = [];
  for (const [m, f] of ADJ) {
    const rule = adjRule(m, f);
    const plural = Math.random() < 0.35;
    const fp = f.endsWith("s") ? f : f + "s";
    if (ADJ_PERSON.has(m) && Math.random() < 0.6) {
      const s = pick(plural ? ADJ_FRAMES_P : ADJ_FRAMES_S), a = plural ? fp : f;
      out.push({ q: s, tag: m, answers: [a], full: s.replace("___", a), rule: rule + (plural ? " Plural → add -s." : "") });
    } else {
      const a = plural ? fp : f;
      out.push({ q: m + " → ___", tag: plural ? "féminin pluriel" : "féminin", answers: [a], full: m + " → " + a, rule: rule + (plural ? " Plural → add -s." : "") });
    }
  }
  return out;
}

/* ---------------- Adverbs ---------------- */
const ADV = [
  ["lent", "lentement", "One syllable → feminine + -ment: lente → lentement (not the -emment rule)."],
  ["doux", "doucement"], ["heureux", "heureusement"], ["sérieux", "sérieusement"], ["actif", "activement"],
  ["attentif", "attentivement"], ["naturel", "naturellement"], ["cruel", "cruellement"], ["franc", "franchement"],
  ["fou", "follement"], ["premier", "premièrement"], ["dernier", "dernièrement"], ["léger", "légèrement"],
  ["complet", "complètement"], ["discret", "discrètement"], ["nouveau", "nouvellement"], ["général", "généralement"],
  ["final", "finalement"], ["rare", "rarement"], ["facile", "facilement"], ["rapide", "rapidement"], ["simple", "simplement"],
  ["probable", "probablement"], ["seul", "seulement"], ["certain", "certainement"], ["malheureux", "malheureusement"],
  ["poli", "poliment", "Ends in a vowel → masculine + -ment."], ["vrai", "vraiment", "Ends in a vowel → masculine + -ment."],
  ["absolu", "absolument", "Ends in a vowel → masculine + -ment."], ["joli", "joliment", "Ends in a vowel → masculine + -ment."],
  ["spontané", "spontanément", "Ends in a vowel → masculine + -ment."], ["passionné", "passionnément", "Ends in a vowel → masculine + -ment."],
  ["évident", "évidemment", "-ent → -emment."], ["patient", "patiemment", "-ent → -emment."], ["prudent", "prudemment", "-ent → -emment."],
  ["récent", "récemment", "-ent → -emment."], ["fréquent", "fréquemment", "-ent → -emment."], ["intelligent", "intelligemment", "-ent → -emment."],
  ["différent", "différemment", "-ent → -emment."], ["violent", "violemment", "-ent → -emment."], ["apparent", "apparemment", "-ent → -emment."],
  ["constant", "constamment", "-ant → -amment."], ["brillant", "brillamment", "-ant → -amment."], ["courant", "couramment", "-ant → -amment."],
  ["suffisant", "suffisamment", "-ant → -amment."], ["élégant", "élégamment", "-ant → -amment."], ["bruyant", "bruyamment", "-ant → -amment."],
  ["gentil", "gentiment", "Exception: gentil → gentiment."], ["précis", "précisément", "Exception: précis → précisément."],
  ["énorme", "énormément", "Exception: énorme → énormément."], ["profond", "profondément", "Exception: profond → profondément."],
  ["bref", "brièvement", "Exception: bref → brièvement."], ["bon", "bien", "Irregular: bon → bien."], ["mauvais", "mal", "Irregular: mauvais → mal."],
  ["gai", "gaiement", "Ends in a vowel → gai + -ment (keeps the e: gaiement)."],
];
function buildAdv() {
  return ADV.map(([adj, adv, r]) => ({
    q: adj + " → ___", tag: "adverbe", answers: [adv], full: adj + " → " + adv,
    rule: r || "Default rule: feminine adjective + -ment (" + adv.replace(/ment$/, "") + " + ment).",
  }));
}

/* ---------------- Categories ---------------- */
const CATEGORIES = [
  { id: "boot", name: "Boot verbs", sub: "-ger, -cer, -yer, è, ll/tt", exam: "Part 6", icon: "👢", color: "#7c5cff", build: buildBoot,
    sheet: `<table><tr><th>Type</th><th>Rule</th><th>Example</th></tr>
<tr><td>-GER</td><td>e before o (nous)</td><td>nous voyag<b>e</b>ons</td></tr>
<tr><td>-CER</td><td>ç before o (nous)</td><td>nous commen<b>ç</b>ons</td></tr>
<tr><td>-YER</td><td>y → i in the boot</td><td>j'envo<b>i</b>e, ils envo<b>i</b>ent / nous envoyons</td></tr>
<tr><td>acheter, lever</td><td>e → è in the boot</td><td>j'ach<b>è</b>te / nous achetons</td></tr>
<tr><td>préférer</td><td>é → è in the boot</td><td>tu préf<b>è</b>res / nous préférons</td></tr>
<tr><td>appeler, jeter</td><td>double consonant in the boot</td><td>j'appe<b>ll</b>e, je je<b>tt</b>e / nous appelons</td></tr></table>
<p>The <b>boot</b> = je, tu, il/elle/on, ils/elles. Nous and vous stay regular.</p><p>Watch the endings: je -e, tu -es, il -e, ils <b>-ent</b> (silent!).</p>` },
  { id: "irr", name: "Être, avoir, faire, aller", sub: "conjugate + choose the verb", exam: "Parts 4 & 7", icon: "⭐", color: "#ff7a59", build: buildIrr,
    sheet: `<table><tr><th></th><th>être</th><th>avoir</th><th>faire</th><th>aller</th></tr>
<tr><td>je</td><td>suis</td><td>ai</td><td>fais</td><td>vais</td></tr><tr><td>tu</td><td>es</td><td>as</td><td>fais</td><td>vas</td></tr>
<tr><td>il/elle</td><td>est</td><td>a</td><td>fait</td><td>va</td></tr><tr><td>nous</td><td>sommes</td><td>avons</td><td>faisons</td><td>allons</td></tr>
<tr><td>vous</td><td>êtes</td><td>avez</td><td>faites</td><td>allez</td></tr><tr><td>ils/elles</td><td>sont</td><td>ont</td><td>font</td><td>vont</td></tr></table>` },
  { id: "expr", name: "Expressions", sub: "faire / avoir / être / aller", exam: "Part 4", icon: "💬", color: "#22c3a6", build: buildExpr,
    sheet: `<p><b>avoir</b>: faim, soif, chaud, froid, peur, raison, tort, sommeil, besoin de, envie de, honte, mal à, … ans, de la chance, l'air, hâte de</p>
<p><b>faire</b>: weather (il fait beau / froid / nuit / 30 degrés), du sport, du vélo, la cuisine, les courses, la vaisselle, attention, la queue, une promenade, la fête, la connaissance de</p>
<p><b>être</b>: d'accord, en retard, à l'heure, en train de</p><p><b>aller</b>: ça va, aller bien à quelqu'un</p>` },
  { id: "fp", name: "Futur proche", sub: "aller + infinitive", exam: "Grammar", icon: "🚀", color: "#3ba7ff", build: buildFP,
    sheet: `<p>Conjugated <b>aller</b> + <b>infinitive</b>: je vais manger, nous allons partir.</p><p>Reflexive: the pronoun goes before the infinitive: je vais <b>me</b> lever, nous allons <b>nous</b> promener.</p>` },
  { id: "qw", name: "Question words", sub: "où, quand, combien, que…", exam: "Part 5", icon: "❓", color: "#f5b82e", build: buildQW,
    sheet: `<p><b>quand</b> when · <b>comment</b> how · <b>où</b> where (accent!) · <b>combien (de)</b> how much/many · <b>pourquoi</b> why · <b>qui</b> who · <b>que / qu'est-ce que</b> what</p>
<p>que + inversion: <i>Que fais-tu ?</i> · qu'est-ce que + normal order: <i>Qu'est-ce que tu fais ?</i></p><p>After a preposition: person → qui (avec qui), thing → quoi (de quoi).</p>` },
  { id: "ql", name: "Quel & lequel", sub: "agreement", exam: "Part 5", icon: "🎯", color: "#ff5c8a", build: buildQL,
    sheet: `<table><tr><th></th><th>masc.</th><th>fém.</th></tr><tr><td>sing.</td><td>quel / lequel</td><td>quelle / laquelle</td></tr><tr><td>pl.</td><td>quels / lesquels</td><td>quelles / lesquelles</td></tr></table>
<p><b>quel</b> goes with a noun (Quel livre ?). <b>lequel</b> replaces the noun (Lequel ?).</p>` },
  { id: "inv", name: "Forming questions", sub: "inversion, -t-, est-ce que", exam: "Grammar", icon: "🔄", color: "#9b6bff", build: buildInv,
    sheet: `<p>Inversion: verb<b>-</b>pronoun: Parles-tu ?</p><p>Two vowels meet → <b>-t-</b>: Va-t-il ? Parle-t-elle ? A-t-on ?</p><p>Noun subject: keep it and add a pronoun: Marie aime-t-elle… ?</p><p>Est-ce que + statement; est-ce qu' before a vowel.</p>` },
  { id: "rp", name: "Reflexives (présent)", sub: "me lève, s'appelle…", exam: "Part 11", icon: "🪞", color: "#2fd07a", build: buildReflPres,
    sheet: `<p>me, te, se, nous, vous, se + verb. Before a vowel or h: m', t', s'.</p><p>Boot changes still apply: je me l<b>è</b>ve, je m'appe<b>ll</b>e, nous nous levons.</p>` },
  { id: "rpc", name: "Reflexives (passé composé)", sub: "être + agreement", exam: "Part 11", icon: "⏪", color: "#14b8c4", build: buildReflPC,
    sheet: `<p>Always <b>être</b>: je me suis, tu t'es, il s'est, nous nous sommes, vous vous êtes, ils se sont.</p>
<p>Participle agrees with the subject: elle s'est levé<b>e</b>, ils se sont levé<b>s</b>, elles se sont levé<b>es</b>.</p>
<p><b>No agreement</b> when a direct object follows (elle s'est lavé les mains) or with parler / téléphoner / écrire / envoyer à (elles se sont parlé).</p>` },
  { id: "adj", name: "Feminine adjectives", sub: "-euse, -ive, -ère, -elle…", exam: "Part 9", icon: "✨", color: "#ff8fd1", build: buildAdj,
    sheet: `<p>Most: add -e. -eux → -euse · -if → -ive · -er → -ère · -el/-en/-on/-et/-il → double + e (cruelle, ancienne, bonne, muette, gentille)</p>
<p>Exceptions -ète: complète, inquiète, discrète, secrète</p><p>Irregular: blanche, franche, sèche, fraîche, longue, douce, fausse, rousse, belle, nouvelle, vieille, folle, grecque, publique, favorite</p><p>Plural: add -s.</p>` },
  { id: "adv", name: "Adverbs", sub: "-ment, -emment, -amment", exam: "Part 10", icon: "⚡", color: "#ffd23f", build: buildAdv,
    sheet: `<p>Default: <b>feminine</b> adj + ment: lente → lentement, heureuse → heureusement</p><p>Ends in a vowel: masculine + ment: poliment, vraiment</p>
<p>-ent → <b>-emment</b> (évidemment) · -ant → <b>-amment</b> (constamment)</p><p>Exceptions: gentiment, précisément, énormément, profondément, brièvement, bien, mal</p>` },
];

/* =================== EXTRA PROBLEMS (v2) =================== */
BOOT_VERBS.push(
  ["arranger", "ger"], ["encourager", "ger"], ["juger", "ger"], ["loger", "ger"], ["obliger", "ger"], ["diriger", "ger"], ["exiger", "ger"], ["interroger", "ger"],
  ["menacer", "cer"], ["forcer", "cer"], ["renoncer", "cer"], ["tracer", "cer"], ["agacer", "cer"],
  ["aboyer", "yer"], ["noyer", "yer"], ["renvoyer", "yer"], ["vouvoyer", "yer"],
  ["semer", "e"], ["soulever", "e"], ["achever", "e"], ["geler", "e"], ["modeler", "e"],
  ["céder", "é"], ["accélérer", "é"], ["régler", "é"], ["révéler", "é"], ["sécher", "é"], ["interpréter", "é"],
  ["ficeler", "dbl"], ["étinceler", "dbl"]
);
const BOOT_SENT = [
  ["Mes parents ___ une nouvelle voiture.", "acheter", 5], ["Nous ___ souvent en Europe.", "voyager", 3],
  ["Je t'___ ce soir.", "appeler", 0], ["Tu ___ tes vieux papiers ?", "jeter", 1],
  ["Nous ___ le cours à huit heures.", "commencer", 3], ["Elle ___ des messages à ses amies.", "envoyer", 2],
  ["Vous ___ le thé ou le café ?", "préférer", 4], ["Ils ___ gagner le match.", "espérer", 5],
  ["Je ___ ma chambre le samedi.", "nettoyer", 0], ["Nous ___ une pizza.", "partager", 3],
  ["Le prof ___ la question.", "répéter", 2], ["Tu ___ ton chien au parc ?", "promener", 1],
  ["Nous ___ nos cousins ce soir.", "appeler", 3], ["On ___ l'anniversaire de mamie.", "célébrer", 2],
  ["Mes amis ___ toujours l'addition.", "payer", 5], ["Je ___ la main pour répondre.", "lever", 0],
  ["Nous ___ d'avis.", "changer", 3], ["Vous ___ la balle.", "lancer", 4], ["Nous ___ vite.", "avancer", 3],
  ["Les élèves ___ les mots difficiles.", "épeler", 5], ["Nous ___ dans le lac.", "nager", 3],
  ["Elles ___ leurs livres dans le sac.", "ranger", 5], ["J'___ de faire du sport.", "essayer", 0],
  ["Nous ___ bien les mots.", "prononcer", 3], ["Tu ___ ta sœur à l'école ?", "emmener", 1],
  ["Ils ___ les ordures.", "jeter", 5], ["Elle ___ un cadeau pour sa mère.", "acheter", 2],
  ["Vous ___ vos amis au café ?", "amener", 4], ["Nous ___ te voir bientôt.", "espérer", 3],
  ["Ils ___ la musique pop.", "préférer", 5], ["Le chien du voisin ___ toute la nuit.", "aboyer", 2],
  ["Nous ___ nos erreurs.", "corriger", 3], ["Tu ___ ton manteau ?", "enlever", 1],
  ["Nous ___ les chaises autour de la table.", "placer", 3], ["Ils ___ un voyage au Japon.", "projeter", 5],
  ["Je ___ mes amis à la fête.", "emmener", 0], ["Tu ___ toujours le dernier morceau !", "manger", 1],
  ["Nous ___ notre équipe.", "encourager", 3], ["Vous ___ les fenêtres ?", "nettoyer", 4],
  ["Elle ___ toujours le dessert.", "préférer", 2], ["Nous ___ nos grands-parents.", "appeler", 3],
  ["Les enfants ___ des cailloux dans l'eau.", "jeter", 5], ["Il ___ le bon numéro.", "rappeler", 2],
];
const _buildBoot = buildBoot;
CATEGORIES[0].build = function () {
  const types = Object.fromEntries(BOOT_VERBS);
  const extra = BOOT_SENT.map(([s, inf, i]) => {
    const forms = conjER(inf, types[inf]);
    return { q: s, tag: inf, answers: forms[i], full: s.replace("___", forms[i][0]), rule: BOOT_RULES[types[inf]] };
  });
  return [..._buildBoot(), ...extra];
};

IRR_SENT.push(
  ["Mes grands-parents ___ très actifs.", "être", 5], ["Vous ___ d'où ?", "être", 4], ["Tu ___ sûr ?", "être", 1],
  ["On ___ en avance.", "être", 2], ["Nous ___ un chat noir.", "avoir", 3], ["Elles ___ de bonnes notes.", "avoir", 5],
  ["Tu ___ cours demain ?", "avoir", 1], ["Vous ___ du football ?", "faire", 4], ["Ils ___ leurs valises.", "faire", 5],
  ["On ___ un pique-nique.", "faire", 2], ["Je ___ du piano.", "faire", 0], ["Vous ___ au marché ?", "aller", 4],
  ["Ils ___ à la montagne.", "aller", 5], ["On ___ au restaurant ce soir.", "aller", 2], ["Nous ___ en ville.", "aller", 3],
  ["Je ___ content de te voir.", "être", 0], ["J'___ deux sœurs.", "avoir", 0], ["Tu ___ à la boulangerie ?", "aller", 1]
);
IRR_CHOOSE.push(
  ["Il ___ du vent aujourd'hui.", ["fait"], "Weather → faire."], ["Tu ___ soif ?", ["as"], "avoir soif."],
  ["Nous ___ en ville cet après-midi.", ["allons"], "Going somewhere → aller."], ["Vous ___ américains ?", ["êtes"], "Nationality → être."],
  ["Elles ___ de la danse.", ["font"], "faire de la danse."], ["Je ___ mal aux pieds.", ["ai"], "avoir mal à."],
  ["Il ___ beaucoup de devoirs.", ["a"], "avoir des devoirs."], ["Ils ___ en train de jouer.", ["sont"], "être en train de."],
  ["Tu ___ quoi ce soir ?", ["fais"], "faire quelque chose."], ["Je ___ au lit, bonne nuit !", ["vais"], "aller au lit."]
);
EXPR.push(
  ["Il ___ gris aujourd'hui.", "fait", "il fait gris"], ["Tu ___ de la fièvre ?", "as", "avoir de la fièvre"],
  ["Nous ___ du shopping.", "faisons", "faire du shopping"], ["Elle ___ les yeux bleus.", "a", "avoir les yeux…"],
  ["Je ___ mon possible.", "fais", "faire de son mieux / son possible"], ["Ils ___ du mal à comprendre.", "ont", "avoir du mal à"],
  ["Vous ___ la sieste ?", "faites", "faire la sieste"], ["On ___ rendez-vous à 5 h.", "a", "avoir rendez-vous"],
  ["Elles ___ semblant de dormir.", "font", "faire semblant de"], ["J'___ l'habitude de me lever tôt.", "ai", "avoir l'habitude de"],
  ["Tu ___ exprès ?", "fais", "faire exprès"], ["Nous ___ le temps.", "avons", "avoir le temps"],
  ["Il ___ la tête.", "fait", "faire la tête"], ["Ça ___ peur !", "fait", "faire peur"],
  ["Vous ___ l'air contents.", "avez", "avoir l'air"], ["Je ___ en colère.", "suis", "être en colère"],
  ["Ils ___ en vacances en juillet.", "sont", "être en vacances"], ["Elle ___ pressée.", "est", "être pressé(e)"]
);
FP.push(
  ["Je ___ un gâteau.", 0, "faire"], ["Nous ___ au cinéma.", 3, "aller"], ["Ils ___ leurs cousins.", 5, "appeler"],
  ["Tu ___ à la fête ?", 1, "venir"], ["Elle ___ un message.", 2, "envoyer"], ["Vous ___ le train.", 4, "prendre"],
  ["Mes amis ___ en retard.", 5, "arriver"], ["On ___ une pizza.", 2, "manger"], ["Je ___ ma chambre.", 0, "ranger"],
  ["Nous ___ en France.", 3, "voyager"], ["Tu ___ la vérité ?", 1, "dire"], ["Il ___ ses clés.", 2, "chercher"]
);
FP_REFL.push(
  ["Nous ___ tôt.", 3, "nous réveiller", "réveiller"], ["Je ___ les dents.", 0, "me brosser", "brosser"],
  ["Ils ___ à la fête.", 5, "s'amuser", "amuser"], ["Tu ___ un peu.", 1, "te reposer", "reposer"]
);
QW.push(
  ["___ est-ce que tu pars ? — Lundi.", ["Quand"], "Time → quand."], ["___ as-tu payé ? — 20 euros.", ["Combien"], "Price → combien."],
  ["___ vient avec nous ?", ["Qui"], "Person as subject → qui."], ["___ dis-tu ?", ["Que"], "Thing, inversion → que."],
  ["___ es-tu triste ?", ["Pourquoi"], "Reason → pourquoi."], ["___ se trouve la gare ?", ["Où"], "Place → où."],
  ["___ trouves-tu ce film ?", ["Comment"], "Opinion: comment trouves-tu… ?"], ["___ de fois par semaine ?", ["Combien"], "combien de fois."],
  ["___ est-ce que tu regardes ?", ["Qu'est-ce que"], "Thing, normal order → qu'est-ce que."], ["Chez ___ vas-tu ?", ["qui"], "Person after chez → qui."],
  ["___ est-ce que tu invites ?", ["Qui"], "Person as object → qui (est-ce que)."], ["Avec ___ écris-tu ? — Avec un stylo.", ["quoi"], "Thing after avec → quoi."],
  ["___ êtes-vous venus ? — En train.", ["Comment"], "Manner → comment."], ["Depuis ___ habites-tu ici ?", ["quand"], "depuis quand."],
  ["___ t'intéresse ?", ["Qu'est-ce qui"], "Thing as subject → qu'est-ce qui."]
);
QL.push(
  ["___ musique écoutes-tu ?", "Quelle", "musique: fem. → quelle."], ["___ film as-tu vu ?", "Quel", "film: masc. → quel."],
  ["___ sont tes amis ?", "Quels", "amis: masc. pl. → quels."], ["___ chance !", "Quelle", "chance: fem. → quelle."],
  ["Tu as deux sacs. ___ prends-tu ?", "Lequel", "Replaces sac → lequel."], ["Voici des jupes. ___ aimes-tu ?", "Lesquelles", "Replaces jupes → lesquelles."],
  ["De ces deux équipes, ___ va gagner ?", "laquelle", "équipe: fem. → laquelle."], ["___ est la date aujourd'hui ?", "Quelle", "date: fem. → quelle."],
  ["___ desserts veux-tu ?", "Quels", "desserts: masc. pl. → quels."], ["Parmi ces livres, ___ as-tu lus ?", "lesquels", "livres → lesquels."],
  ["À ___ heure commence le film ?", "quelle", "heure: fem. → quelle."], ["___ temps ! Il fait si beau.", "Quel", "Exclamation, temps: masc. → quel."]
);
INV.push(
  ["Vous parlez espagnol.", "Parlez-vous espagnol ?", "Verb-hyphen-pronoun."], ["Elle a un frère.", "A-t-elle un frère ?", "a + elle → a-t-elle."],
  ["Il joue du piano.", "Joue-t-il du piano ?", "-e + il → -t-."], ["Tu fais du sport.", "Fais-tu du sport ?", "Verb-hyphen-pronoun."],
  ["Elles sont fatiguées.", "Sont-elles fatiguées ?", "Ends in t → no extra -t-."], ["On part quand ?", "Quand part-on ?", "Ends in t → no extra -t-."],
  ["Nous allons au parc.", "Allons-nous au parc ?", "Verb-hyphen-pronoun."], ["Il appelle sa mère.", "Appelle-t-il sa mère ?", "-e + il → -t-."],
  ["Ta sœur habite ici.", "Ta sœur habite-t-elle ici ?", "Noun subject + elle with -t-."], ["Tu t'appelles comment ?", "Comment t'appelles-tu ?", "Pronoun before the verb, subject after."],
  ["Elle va où ?", "Où va-t-elle ?", "Question word first, -t-."], ["Il mange quoi ?", "Que mange-t-il ?", "quoi → que in front with inversion."]
);
ADJ.push(
  ["positif", "positive"], ["négatif", "négative"], ["impulsif", "impulsive"], ["original", "originale"], ["normal", "normale"],
  ["spécial", "spéciale"], ["réel", "réelle"], ["exceptionnel", "exceptionnelle"], ["professionnel", "professionnelle"], ["parisien", "parisienne"],
  ["coréen", "coréenne"], ["mexicain", "mexicaine"], ["chinois", "chinoise"], ["japonais", "japonaise"], ["breton", "bretonne"],
  ["pareil", "pareille"], ["dangereux", "dangereuse"], ["délicieux", "délicieuse"], ["joyeux", "joyeuse"], ["merveilleux", "merveilleuse"],
  ["affreux", "affreuse"], ["peureux", "peureuse"], ["précieux", "précieuse"], ["chanceux", "chanceuse"], ["rêveur", "rêveuse"],
  ["moqueur", "moqueuse"], ["protecteur", "protectrice"], ["supérieur", "supérieure"], ["extérieur", "extérieure"], ["entier", "entière"],
  ["régulier", "régulière"], ["familier", "familière"], ["coquet", "coquette"], ["sot", "sotte"], ["idiot", "idiote"], ["épuisé", "épuisée"],
  ["sensible", "sensible"], ["drôle", "drôle"], ["blond", "blonde"], ["brun", "brune"], ["méchant", "méchante"], ["intelligent", "intelligente"]
);
["dangereux","joyeux","chanceux","rêveur","moqueur","peureux","coquet","idiot","sensible","drôle","blond","brun","méchant","intelligent","positif","négatif","impulsif","original","parisien","coréen","mexicain","chinois","japonais","breton","professionnel","épuisé"].forEach((a) => ADJ_PERSON.add(a));
ADV.push(
  ["entier", "entièrement"], ["régulier", "régulièrement"], ["joyeux", "joyeusement"], ["dangereux", "dangereusement"], ["exact", "exactement"],
  ["parfait", "parfaitement"], ["total", "totalement"], ["réel", "réellement"], ["spécial", "spécialement"], ["normal", "normalement"],
  ["actuel", "actuellement"], ["habituel", "habituellement"], ["sûr", "sûrement"], ["lourd", "lourdement"], ["fort", "fortement"],
  ["long", "longuement"], ["nerveux", "nerveusement"], ["courageux", "courageusement"], ["sincère", "sincèrement"], ["triste", "tristement"],
  ["calme", "calmement"], ["résolu", "résolument", "Ends in a vowel → masculine + -ment."], ["assidu", "assidûment", "Exception: assidu → assidûment (û)."],
  ["aveugle", "aveuglément", "Exception: aveugle → aveuglément."], ["conforme", "conformément", "Exception: conforme → conformément."],
  ["puissant", "puissamment", "-ant → -amment."], ["savant", "savamment", "-ant → -amment."], ["méchant", "méchamment", "-ant → -amment."],
  ["indépendant", "indépendamment", "-ant → -amment."], ["conscient", "consciemment", "-ent → -emment."], ["négligent", "négligemment", "-ent → -emment."],
  ["innocent", "innocemment", "-ent → -emment."], ["ardent", "ardemment", "-ent → -emment."], ["éloquent", "éloquemment", "-ent → -emment."],
  ["discret", "discrètement"], ["secret", "secrètement"], ["vif", "vivement"], ["bref", "brièvement", "Exception: bref → brièvement."]
);
// dedupe ADV (bref was already there)
for (let i = ADV.length - 1; i >= 0; i--) if (ADV.findIndex((x) => x[0] === ADV[i][0]) !== i) ADV.splice(i, 1);

/* ---------------- Fix the mistake ---------------- */
const FIX = [
  ["Nous mangons au restaurant.", "mangeons", "-GER: nous mangeons."], ["Ils envoie des lettres.", "envoient", "ils → -ent: ils envoient."],
  ["Tu prefères le thé ?", "préfères", "préférer keeps the first é: tu préfères."], ["Je jete mes vieux papiers.", "jette", "jeter doubles the t in the boot: je jette."],
  ["Nous commencons à huit heures.", "commençons", "-CER: nous commençons."], ["Elle s'appele Julie.", ["appelle", "s'appelle"], "appeler doubles the l: elle s'appelle."],
  ["Vous faisez du bruit.", "faites", "faire: vous faites."], ["Elle s'est levé tôt.", "levée", "Reflexive PC agrees with elle: levée."],
  ["Ils se sont parlés hier.", "parlé", "parler à → no agreement."], ["Ma sœur est très sportif.", "sportive", "-if → -ive."],
  ["Cette robe est blanc.", "blanche", "blanc → blanche."], ["Il parle évidament trop.", "évidemment", "évident → évidemment."],
  ["Elle conduit lentment.", "lentement", "Feminine + ment: lentement."], ["Quel chanson préfères-tu ?", "quelle", "chanson is feminine → quelle."],
  ["Lequel de ces filles est ta sœur ?", "laquelle", "filles → laquelle."], ["Va-il au cinéma ?", "va-t-il", "Vowel + vowel → -t-."],
  ["J'achete du pain.", "achète", "acheter: j'achète."], ["Nous voyagons souvent.", "voyageons", "-GER: nous voyageons."],
  ["Nous appellons nos amis.", "appelons", "Nous keeps one l: nous appelons."], ["Vous jettez vos déchets.", "jetez", "Vous keeps one t: vous jetez."],
  ["Je nettoye ma chambre.", "nettoie", "-YER: je nettoie."], ["Elles achetent des fleurs.", "achètent", "Boot: ils/elles achètent."],
  ["Nous préfèrons la plage.", "préférons", "Nous keeps é: nous préférons."], ["Ils faisent du ski.", "font", "faire: ils font."],
  ["Nous allez au cinéma.", "allons", "aller: nous allons."], ["Tu est en retard.", "es", "être: tu es."],
  ["J'ai froid, il est froid dehors.", "fait", "Weather → il fait froid."], ["Mes amies sont très heureux.", "heureuses", "Fem. plural: heureuses."],
  ["Ma grand-mère est vieux.", "vieille", "vieux → vieille."], ["Elle parle gentillement.", "gentiment", "Exception: gentiment."],
  ["Il répond poliement.", "poliment", "Ends in a vowel → poli + ment."], ["Ils travaillent constament.", "constamment", "-ant → -amment."],
  ["Ou habites-tu ?", "où", "Place → où (accent)."], ["Combien des frères as-tu ?", "de", "combien de + noun."],
  ["Quels heure est-il ?", "quelle", "heure: fem. sing. → quelle."], ["Elles se sont levé tard.", "levées", "Agrees with elles: levées."],
  ["Je me lêve à sept heures.", "lève", "Accent grave: je me lève."], ["Tu te appelles comment ?", ["t'appelles", "t'"], "te → t' before a vowel."],
  ["C'est une fille très discrette.", "discrète", "Exception: discret → discrète."], ["Mes cousines sont italiens.", "italiennes", "Fem. plural: italiennes."],
  ["Nous espèrons gagner.", "espérons", "Nous keeps é: nous espérons."], ["Elle répete la question.", "répète", "Boot: elle répète."],
  ["Ils se sont lavés les mains.", "lavé", "Direct object after (les mains) → no agreement."], ["Parle-elle français ?", "parle-t-elle", "Vowel + vowel → -t-."],
  ["Est-ce que il vient ?", ["qu'il", "est-ce qu'il"], "Est-ce qu' before a vowel."], ["Vous vous êtes amusé, les filles ?", "amusées", "Vous = les filles → amusées."],
  ["Ils avont un chien.", "ont", "avoir: ils ont."], ["Il fait la cuisine et il fait faim.", "a", "avoir faim: il a faim."],
  ["Elles vont faire du vélo et elles vont nagent.", "nager", "Futur proche: aller + infinitive."],
];
function buildFix() {
  return FIX.map(([s, a, r]) => {
    const ans = Array.isArray(a) ? a : [a];
    return { q: s, tag: "corrige l'erreur", answers: ans, full: "→ " + ans[0], rule: r, long: false };
  });
}
CATEGORIES.push({
  id: "fix", name: "Fix the mistake", sub: "spot it, type the fix", exam: "All parts", icon: "🕵️", color: "#ff9f43", build: buildFix,
  sheet: `<p>Each sentence has <b>one</b> mistake. Type the corrected word.</p><p>Usual suspects: missing accents, boot-verb spelling, -ent endings, agreement, -t- in inversion.</p>`,
});
