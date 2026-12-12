const {language:uiLanguage,t,meaning,prompt:localPrompt,matchHint}=window.duolearnI18n||{language:"en",t:s=>s,meaning:s=>s,prompt:s=>s,matchHint:s=>s};
// Play only pre-generated Piper German audio from our own site.
const playGerman = (() => {
  let activeAudio = null;
  let request = 0;
  const slug = text => text.trim().toLocaleLowerCase("de")
    .replace(/ä/g, "ae").replace(/ö/g, "oe").replace(/ü/g, "ue").replace(/ß/g, "ss")
    .replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "");
  const available = new Set(["hallo","ja","nein","danke","bitte","tschuess","guten","morgen","ich","du","bin","bist","hier","da","muede","gut","sehr","guten-morgen","du-bist","ich-bin","ich-bin-hier","du-bist-da","sehr-gut","hungrig","durstig","krank","ich-bin-hungrig","du-bist-durstig","ich-bin-krank","ich-bin-durstig","du-bist-hungrig","du-bist-krank","nein-danke","ja-bitte","ich-bin-muede","du-bist-muede","wie-geht-s","nicht-gut","und-dir","nicht","und","dir","wie","geht-s","gut-danke","was","ist","das","was-ist-das","weiss","ich-weiss","ich-weiss-nicht","wo","er","sie","wo-bist-du","er-ist-hier","er-ist-da","sie-ist-hier","sie-ist-da"]);
  return text => {
    const id = ++request;
    if (activeAudio) { activeAudio.pause(); activeAudio = null; }
    const key = slug(text);
    if (!available.has(key)) { console.warn("Piper audio not available:", key); return; }
    const audio = new Audio("/audio/" + (key === "bitte" ? "bitte-v2" : key) + ".mp3");
    activeAudio = audio;
    let failed = false;
    const onFailure = () => {
      if (failed || id !== request) return;
      failed = true;
      audio.pause();
      activeAudio = null;
      console.warn("Piper audio could not play:", key);
    };
    audio.addEventListener("error", onFailure, {once:true});
    audio.play().catch(onFailure);
  };
})();

(async () => {
  await window.duolearnAccount?.ready;
  const loading=document.getElementById('account-loading');if(loading)loading.hidden=true;
(() => {
      const completedKey = "duolearn_onboarding_source_completed";
      const sourceKey = "duolearn_onboarding_source";
      const onboarding = document.getElementById("onboarding");
      const form = document.getElementById("source-form");
      const continueButton = document.getElementById("continue");
      const skipButton = document.getElementById("skip");
      let completed = false;
      try { completed = localStorage.getItem(completedKey) === "true"; } catch (_) {}

      const policyVersion = "2";
      const policyKey = "duolearn_policy_version";
      const policy = document.getElementById("policy");
      const agreement = document.getElementById("policy-agree");
      const policyContinue = document.getElementById("policy-continue");
      let accepted = false;
      try { accepted = localStorage.getItem(policyKey) === policyVersion; } catch (_) {}
      const home = document.getElementById("home");
      function showPolicy() {
        policy.hidden = accepted;
        home.hidden = !accepted;
        document.getElementById("bottom-nav").hidden = !accepted;
        if (!accepted) document.getElementById("policy-title").focus();
      }
      if (!completed) onboarding.hidden = false;
      else showPolicy();

      agreement.addEventListener("change", () => {
        policyContinue.disabled = !agreement.checked;
      });
      document.getElementById("policy-form").addEventListener("submit", event => {
        event.preventDefault();
        if (!agreement.checked) return;
        try { localStorage.setItem(policyKey, policyVersion); } catch (_) {}
        accepted = true;
        policy.hidden = true;
        home.hidden = false;
        document.getElementById("bottom-nav").hidden = false;
      });

      form.addEventListener("change", () => {
        continueButton.disabled = !form.querySelector('input[name="source"]:checked');
      });

      function finish(source) {
        try {
          if (source) localStorage.setItem(sourceKey, source);
          localStorage.setItem(completedKey, "true");
        } catch (_) {}
        onboarding.hidden = true;
        showPolicy();
      }

      form.addEventListener("submit", (event) => {
        event.preventDefault();
        const selected = form.querySelector('input[name="source"]:checked');
        if (selected) finish(selected.value);
      });
      skipButton.addEventListener("click", () => finish(null));
    })();

(() => {
      const home = document.getElementById("home"), lesson = document.getElementById("lesson"), area = document.getElementById("lesson-content");
      const words = [["Hallo","Hello"],["Ja","Yes"],["Nein","No"],["Danke","Thank you"],["Bitte","Please / You're welcome"]];
      const lesson1 = [
        {type:"match",pairs:words.slice(0,4),hint:"Hallo = hej · Ja = ja · Nein = nej · Danke = tack"},
        {type:"write",q:"Skriv 'hej' på tyska.",a:"Hallo",hint:"Tips: börjar på H."},
        {type:"choice",q:"Hallo!",opts:["Hallo!","Nein!","Danke!"],a:"Hallo!",hint:"Hallo betyder hej. Hur hälsar du tillbaka?"},
        {type:"build",q:"Nej, tack.",tokens:["danke","Nein"],a:"Nein danke",hint:"Nein = nej · danke = tack"},
        {type:"write",q:"Skriv 'tack' på tyska.",a:"Danke",hint:"Tips: börjar på D."},
        {type:"choice",q:"Danke!",opts:["Nein!","Bitte!","Hallo!"],a:"Bitte!",hint:"Danke = tack. Bitte = varsågod."},
        {type:"build",q:"Ja, tack.",tokens:["bitte","Ja"],a:"Ja bitte",hint:"Ja = ja · bitte = tack (vid ett erbjudande)"},
        {type:"match",pairs:[words[4],words[3],words[2],words[0]],hint:"Bitte = varsågod / snälla"},
        {type:"choice",q:"Vill du tacka nej?",opts:["Ja, bitte.","Nein, danke.","Hallo!"],a:"Nein, danke.",hint:"Nein = nej · danke = tack"},
        {type:"build",q:"Ja, tack!",tokens:["bitte","Ja"],a:"Ja bitte",hint:"Använd orden du redan har tränat på."}
      ];
      const lesson2 = [
        {type:"match",pairs:[["Tschüss","Hej då"],["Hallo","Hej"],["Danke","Tack"],["Nein","Nej"]],hint:"Nytt ord: Tschüss = hej då"},
        {type:"choice",q:"Tschüss!",opts:["Tschüss!","Danke!","Nein!"],a:"Tschüss!",hint:"Någon säger hej då. Svara med samma hälsning."},
        {type:"write",q:"Skriv 'hej då' på tyska.",a:"Tschüss",hint:"Tips: Tsch… (du kan också skriva Tschuess)."},
        {type:"build",q:"God morgon.",tokens:["Morgen","Guten"],a:"Guten Morgen",hint:"Ny fras: Guten Morgen = god morgon"},
        {type:"match",pairs:[["Guten","God (i en hälsning)"],["Morgen","Morgon"],["Tschüss","Hej då"],["Bitte","Varsågod / snälla"]],hint:"Guten Morgen betyder god morgon. Morgen betyder morgon."},
        {type:"choice",q:"Guten Morgen!",opts:["Nein!","Guten Morgen!","Danke!"],a:"Guten Morgen!",hint:"Någon hälsar på morgonen. Hälsa tillbaka."},
        {type:"write",q:"Skriv 'morgon' på tyska.",a:"Morgen",hint:"Tips: börjar på M."},
        {type:"build",q:"Nej, tack.",tokens:["danke","Nein"],a:"Nein danke",hint:"Repetition från lektion 1."},
        {type:"choice",q:"Danke!",opts:["Hallo!","Bitte!","Nein!"],a:"Bitte!",hint:"Någon tackar dig. Svara varsågod."},
        {type:"build",q:"God morgon!",tokens:["Morgen","Guten"],a:"Guten Morgen",hint:"Bygg hälsningen du nyss lärde dig."}
      ];
      const lesson3 = [
  {
    "type": "match",
    "pairs": [
      [
        "Ich",
        "Jag"
      ],
      [
        "Du",
        "Du"
      ],
      [
        "Bin",
        "Är (jag)"
      ],
      [
        "Bist",
        "Är (du)"
      ]
    ],
    "hint": "Ich = jag · Du = du · Ich bin = jag är · Du bist = du är"
  },
  {
    "type": "choice",
    "q": "Ich",
    "opts": [
      "Jag",
      "Du",
      "Nej"
    ],
    "a": "Jag",
    "hint": "Lyssna och välj rätt betydelse."
  },
  {
    "type": "write",
    "q": "Skriv 'jag' på tyska.",
    "a": "Ich",
    "hint": "Tips: börjar på I."
  },
  {
    "type": "build",
    "q": "Jag är.",
    "tokens": [
      "bin",
      "Ich"
    ],
    "a": "Ich bin",
    "hint": "Ich = jag · bin = är"
  },
  {
    "type": "choice",
    "q": "Du bist",
    "opts": [
      "Jag är",
      "Du är",
      "God morgon"
    ],
    "a": "Du är",
    "hint": "Du = du · bist = är"
  },
  {
    "type": "write",
    "q": "Skriv 'du' på tyska.",
    "a": "Du",
    "hint": "Samma stavning som på svenska."
  },
  {
    "type": "build",
    "q": "Du är.",
    "tokens": [
      "bist",
      "Du"
    ],
    "a": "Du bist",
    "hint": "Du + bist"
  },
  {
    "type": "match",
    "pairs": [
      [
        "Ich bin",
        "Jag är"
      ],
      [
        "Du bist",
        "Du är"
      ],
      [
        "Hallo",
        "Hej"
      ],
      [
        "Danke",
        "Tack"
      ]
    ],
    "hint": "Repetera gamla och nya ord."
  },
  {
    "type": "choice",
    "q": "Ich bin",
    "opts": [
      "Du är",
      "Jag är",
      "Hej då"
    ],
    "a": "Jag är",
    "hint": "Vad betyder frasen?"
  },
  {
    "type": "build",
    "q": "Jag är.",
    "tokens": [
      "bist",
      "bin",
      "Ich"
    ],
    "a": "Ich bin",
    "hint": "Välj rätt form av verbet."
  }
];
      const lesson4 = [
  {
    "type": "match",
    "pairs": [
      [
        "hier",
        "här"
      ],
      [
        "da",
        "där"
      ],
      [
        "müde",
        "trött"
      ],
      [
        "gut",
        "bra"
      ]
    ],
    "hint": "hier = här · da = där · müde = trött · gut = bra"
  },
  {
    "type": "choice",
    "q": "Ich bin hier.",
    "opts": [
      "Jag är här",
      "Jag är trött",
      "Du är där"
    ],
    "a": "Jag är här",
    "hint": "Lyssna och välj betydelsen."
  },
  {
    "type": "write",
    "q": "Skriv 'här' på tyska.",
    "a": "hier",
    "hint": "Börjar på h."
  },
  {
    "type": "build",
    "q": "Jag är trött.",
    "tokens": [
      "müde",
      "Ich",
      "bin"
    ],
    "a": "Ich bin müde",
    "hint": "Ich bin = jag är · müde = trött"
  },
  {
    "type": "choice",
    "q": "Du bist da.",
    "opts": [
      "Du är här",
      "Du är där",
      "Jag är där"
    ],
    "a": "Du är där",
    "hint": "da = där (i denna mening)"
  },
  {
    "type": "write",
    "q": "Skriv 'trött' på tyska.",
    "a": "müde",
    "hint": "Du kan också skriva muede."
  },
  {
    "type": "build",
    "q": "Du är där.",
    "tokens": [
      "da",
      "bist",
      "Du"
    ],
    "a": "Du bist da",
    "hint": "Du bist = du är"
  },
  {
    "type": "match",
    "pairs": [
      [
        "Ich bin hier",
        "Jag är här"
      ],
      [
        "Du bist da",
        "Du är där"
      ],
      [
        "Ich bin müde",
        "Jag är trött"
      ],
      [
        "gut",
        "bra"
      ]
    ],
    "hint": "Repetera meningarna."
  },
  {
    "type": "choice",
    "q": "Sehr gut!",
    "opts": [
      "Mycket bra!",
      "Hej då!",
      "Jag är trött!"
    ],
    "a": "Mycket bra!",
    "hint": "Bonusfras: sehr = mycket."
  },
  {
    "type": "build",
    "q": "Du är trött.",
    "tokens": [
      "müde",
      "Du",
      "bist"
    ],
    "a": "Du bist müde",
    "hint": "Du bist + müde"
  }
];
      const lesson5 = [
  {
    "type": "match",
    "pairs": [
      [
        "hungrig",
        "Hungrig"
      ],
      [
        "durstig",
        "Törstig"
      ],
      [
        "krank",
        "Sjuk"
      ],
      [
        "müde",
        "Trött"
      ]
    ],
    "hint": "Tre nya ord: hungrig = hungrig · durstig = törstig · krank = sjuk."
  },
  {
    "type": "choice",
    "q": "Ich bin hungrig.",
    "opts": [
      "Jag är törstig",
      "Jag är hungrig",
      "Du är trött"
    ],
    "a": "Jag är hungrig",
    "hint": "Ich bin = jag är."
  },
  {
    "type": "write",
    "q": "Skriv 'törstig' på tyska.",
    "a": "durstig",
    "hint": "Tips: börjar på d."
  },
  {
    "type": "build",
    "q": "Jag är törstig.",
    "tokens": [
      "durstig",
      "Ich",
      "bin"
    ],
    "a": "Ich bin durstig",
    "hint": "Ich bin = jag är."
  },
  {
    "type": "choice",
    "q": "Du bist durstig.",
    "opts": [
      "Du är törstig",
      "Jag är törstig",
      "Du är sjuk"
    ],
    "a": "Du är törstig",
    "hint": "Du bist = du är."
  },
  {
    "type": "write",
    "q": "Skriv 'sjuk' på tyska.",
    "a": "krank",
    "hint": "Tips: börjar på kr."
  },
  {
    "type": "build",
    "q": "Du är hungrig.",
    "tokens": [
      "hungrig",
      "Du",
      "bist"
    ],
    "a": "Du bist hungrig",
    "hint": "Kom ihåg: Du bist."
  },
  {
    "type": "match",
    "pairs": [
      [
        "Ich bin krank",
        "Jag är sjuk"
      ],
      [
        "Du bist hungrig",
        "Du är hungrig"
      ],
      [
        "Ich bin durstig",
        "Jag är törstig"
      ],
      [
        "Du bist müde",
        "Du är trött"
      ]
    ],
    "hint": "Repetera de nya orden tillsammans med Ich bin och Du bist."
  },
  {
    "type": "choice",
    "q": "Ich bin krank.",
    "opts": [
      "Jag är trött",
      "Du är sjuk",
      "Jag är sjuk"
    ],
    "a": "Jag är sjuk",
    "hint": "Lyssna och välj betydelsen."
  },
  {
    "type": "build",
    "q": "Du är sjuk.",
    "tokens": [
      "krank",
      "Du",
      "bist"
    ],
    "a": "Du bist krank",
    "hint": "Använd Du bist och ordet för sjuk."
  }
];
      const lesson7 = [
  {
    "type": "match",
    "pairs": [
      [
        "Wie geht's?",
        "Hur mår du?"
      ],
      [
        "Gut",
        "Bra"
      ],
      [
        "Nicht gut",
        "Inte bra"
      ],
      [
        "Und dir?",
        "Och du?"
      ]
    ],
    "hint": "Wie geht's? = Hur mår du? · Und dir? = Och du?"
  },
  {
    "type": "choice",
    "q": "Wie geht's?",
    "opts": [
      "Hur mår du?",
      "Hej då",
      "God morgon"
    ],
    "a": "Hur mår du?",
    "hint": "En vanlig fråga när man hälsar."
  },
  {
    "type": "write",
    "q": "Skriv 'inte' på tyska.",
    "a": "nicht",
    "hint": "nicht = inte"
  },
  {
    "type": "build",
    "q": "Inte bra.",
    "tokens": [
      "gut",
      "Nicht"
    ],
    "a": "Nicht gut",
    "hint": "nicht = inte"
  },
  {
    "type": "choice",
    "q": "Und dir?",
    "opts": [
      "Och du?",
      "Jag är här",
      "Tack"
    ],
    "a": "Och du?",
    "hint": "und = och"
  },
  {
    "type": "write",
    "q": "Skriv 'och' på tyska.",
    "a": "und",
    "hint": "Tre bokstäver."
  },
  {
    "type": "build",
    "q": "Och du?",
    "tokens": [
      "dir",
      "Und"
    ],
    "a": "Und dir",
    "hint": "Und + dir"
  },
  {
    "type": "match",
    "pairs": [
      [
        "nicht",
        "inte"
      ],
      [
        "und",
        "och"
      ],
      [
        "Sehr gut",
        "Mycket bra"
      ],
      [
        "Danke",
        "Tack"
      ]
    ],
    "hint": "Repetera gamla och nya ord."
  },
  {
    "type": "choice",
    "q": "Nicht gut.",
    "opts": [
      "Inte bra",
      "Mycket bra",
      "Jag är här"
    ],
    "a": "Inte bra",
    "hint": "nicht = inte"
  },
  {
    "type": "build",
    "q": "Hur mår du?",
    "tokens": [
      "geht's",
      "Wie"
    ],
    "a": "Wie geht's",
    "hint": "Wie + geht's"
  }
];
      const lesson6 = [{"type":"match","pairs":[["hungrig","Hungrig"],["durstig","Törstig"],["krank","Sjuk"],["müde","Trött"]],"hint":"Repetera orden från förra lektionen."},{"type":"choice","q":"Du bist hungrig.","opts":["Du är hungrig","Jag är hungrig","Du är sjuk"],"a":"Du är hungrig"},{"type":"write","q":"Skriv 'hungrig' på tyska.","a":"hungrig"},{"type":"build","q":"Jag är sjuk.","tokens":["krank","bin","Ich"],"a":"Ich bin krank"},{"type":"choice","q":"Ich bin durstig.","opts":["Jag är törstig","Jag är trött","Du är törstig"],"a":"Jag är törstig"},{"type":"write","q":"Skriv 'trött' på tyska.","a":"müde"},{"type":"build","q":"Du är törstig.","tokens":["durstig","bist","Du"],"a":"Du bist durstig"},{"type":"match","pairs":[["Ich bin hungrig","Jag är hungrig"],["Du bist krank","Du är sjuk"],["Ich bin müde","Jag är trött"],["Du bist durstig","Du är törstig"]],"hint":"Ich bin = jag är · Du bist = du är"},{"type":"choice","q":"Du bist krank.","opts":["Du är sjuk","Jag är sjuk","Du är trött"],"a":"Du är sjuk"},{"type":"build","q":"Jag är hungrig.","tokens":["hungrig","bin","Ich"],"a":"Ich bin hungrig"}];
      const lesson9 = [{"type":"match","pairs":[["Was","Vad"],["ist","Är"],["das","Det"],["Was ist das?","Vad är det?"]]},{"type":"choice","q":"Was ist das?","a":"Vad är det?","opts":["Vad är det?","Hur mår du?","Och du?"]},{"type":"write","q":"Skriv 'vad' på tyska.","a":"was"},{"type":"build","q":"Vad är det?","a":"Was ist das","tokens":["das","ist","Was"]},{"type":"choice","q":"das","a":"Det","opts":["Jag","Det","Här"]},{"type":"write","q":"Skriv 'det' på tyska.","a":"das"},{"type":"build","q":"Vad är det?","a":"Was ist das","tokens":["das","ist","Was"]},{"type":"match","pairs":[["ist","Är"],["Was","Vad"],["Hallo","Hej"],["Danke","Tack"]]},{"type":"choice","q":"ist","a":"Är","opts":["Inte","Är","Och"]},{"type":"build","q":"Vad är det?","a":"Was ist das","tokens":["das","ist","Was"]}];
      const lesson10 = [{"type":"match","pairs":[["Was","Vad"],["das","Det"],["ist","Är"],["Wie geht's?","Hur mår du?"]]},{"type":"choice","q":"Was ist das?","a":"Vad är det?","opts":["Hur mår du?","Vad är det?","Inte bra"]},{"type":"write","q":"Skriv 'är' (som i 'det är') på tyska.","a":"ist"},{"type":"build","q":"Vad är det?","a":"Was ist das","tokens":["das","ist","Was"]},{"type":"choice","q":"Was","a":"Vad","opts":["Vad","Var","Det"]},{"type":"write","q":"Skriv 'vad' på tyska.","a":"was"},{"type":"build","q":"Jag är trött.","a":"Ich bin müde","tokens":["müde","bin","Ich"]},{"type":"match","pairs":[["Was ist das?","Vad är det?"],["Und dir?","Och du?"],["Sehr gut","Mycket bra"],["Ich bin","Jag är"]]},{"type":"choice","q":"das","a":"Det","opts":["Du","Det","Bra"]},{"type":"build","q":"Vad är det?","a":"Was ist das","tokens":["das","ist","Was"]}];
      const lesson8 = [{"type":"match","pairs":[["Wie geht's?","Hur mår du?"],["Sehr gut","Mycket bra"],["Nicht gut","Inte bra"],["Und dir?","Och du?"]],"hint":"Repetera frågan och svaren."},{"type":"choice","q":"Wie geht's?","opts":["Hur mår du?","Hej då","Tack"],"a":"Hur mår du?"},{"type":"write","q":"Skriv 'bra' på tyska.","a":"gut"},{"type":"build","q":"Mycket bra.","tokens":["gut","Sehr"],"a":"Sehr gut"},{"type":"choice","q":"Und dir?","opts":["Och du?","Jag är trött","Hej"],"a":"Och du?"},{"type":"write","q":"Skriv 'inte' på tyska.","a":"nicht"},{"type":"build","q":"Inte bra.","tokens":["gut","Nicht"],"a":"Nicht gut"},{"type":"match","pairs":[["Hallo","Hej"],["Danke","Tack"],["Ich bin müde","Jag är trött"],["Und dir?","Och du?"]],"hint":"Repetera hälsningar och hur du mår."},{"type":"choice","q":"Ich bin müde.","opts":["Jag är trött","Du är trött","Jag är sjuk"],"a":"Jag är trött"},{"type":"build","q":"Hur mår du?","tokens":["geht's","Wie"],"a":"Wie geht's"}];
      const lesson11 = [{"type":"match","pairs":[["Ich","Jag"],["weiß","Vet"],["nicht","Inte"],["Ich weiß nicht","Jag vet inte"]],"hint":"weiß = vet. Ich weiß nicht = jag vet inte."},{"type":"choice","q":"Ich weiß nicht.","opts":["Jag vet inte","Jag är trött","Jag är här"],"a":"Jag vet inte"},{"type":"write","q":"Skriv 'vet' (som i jag vet) på tyska.","a":"weiß","hint":"Du kan också skriva weiss."},{"type":"build","q":"Jag vet.","tokens":["weiß","Ich"],"a":"Ich weiß"},{"type":"choice","q":"Ich weiß.","opts":["Jag är här","Jag vet","Jag vet inte"],"a":"Jag vet"},{"type":"write","q":"Skriv 'inte' på tyska.","a":"nicht"},{"type":"build","q":"Jag vet inte.","tokens":["nicht","Ich","weiß"],"a":"Ich weiß nicht"},{"type":"match","pairs":[["Ich weiß","Jag vet"],["Ich weiß nicht","Jag vet inte"],["Ich bin","Jag är"],["Nicht gut","Inte bra"]]},{"type":"choice","q":"weiß","opts":["Är","Inte","Vet"],"a":"Vet"},{"type":"build","q":"Jag vet inte.","tokens":["weiß","nicht","Ich"],"a":"Ich weiß nicht"}];
      const lesson12=[{"type":"match","pairs":[["Wo","Var"],["Er","Han"],["Sie","Hon"],["ist","Är"]]},{"type":"choice","q":"Wo bist du?","a":"Var är du?","opts":["Hur mår du?","Var är du?","Vad är det?"]},{"type":"write","q":"Skriv 'var' på tyska.","a":"wo"},{"type":"build","q":"Han är här.","a":"Er ist hier","tokens":["hier","ist","Er"]},{"type":"choice","q":"Sie ist da.","a":"Hon är där","opts":["Han är där","Hon är där","Hon är här"]},{"type":"write","q":"Skriv 'hon' på tyska.","a":"sie"},{"type":"build","q":"Var är du?","a":"Wo bist du","tokens":["du","bist","Wo"]},{"type":"match","pairs":[["Er ist hier","Han är här"],["Sie ist da","Hon är där"],["Ich bin hier","Jag är här"],["Du bist da","Du är där"]]},{"type":"choice","q":"Er ist hier.","a":"Han är här","opts":["Han är där","Hon är här","Han är här"]},{"type":"build","q":"Hon är där.","a":"Sie ist da","tokens":["da","ist","Sie"]}];
 const lesson13=[{"type":"match","pairs":[["Wo","Var"],["Er","Han"],["Sie","Hon"],["hier","Här"]]},{"type":"choice","q":"Er ist da.","a":"Han är där","opts":["Han är här","Hon är där","Han är där"]},{"type":"write","q":"Skriv 'han' på tyska.","a":"er"},{"type":"build","q":"Hon är här.","a":"Sie ist hier","tokens":["hier","ist","Sie"]},{"type":"choice","q":"Wo bist du?","a":"Var är du?","opts":["Vad är det?","Var är du?","Hur mår du?"]},{"type":"write","q":"Skriv 'var' på tyska.","a":"wo"},{"type":"build","q":"Han är där.","a":"Er ist da","tokens":["da","ist","Er"]},{"type":"match","pairs":[["Sie ist hier","Hon är här"],["Er ist da","Han är där"],["Ich bin müde","Jag är trött"],["Wo bist du?","Var är du?"]]},{"type":"choice","q":"Sie ist hier.","a":"Hon är här","opts":["Hon är här","Han är här","Hon är där"]},{"type":"build","q":"Var är du?","a":"Wo bist du","tokens":["du","bist","Wo"]}];
 let currentLesson=1, qs=lesson1;
      const lessons=[lesson1,lesson2,lesson3,lesson4];
      if(document.getElementById("start-lesson5"))lessons.push(lesson5);
      if(document.getElementById("start-lesson6"))lessons.push(lesson6);
      if(document.getElementById("start-lesson7"))lessons.push(lesson7);
      if(document.getElementById("start-lesson8"))lessons.push(lesson8);
      if(document.getElementById("start-lesson9"))lessons.push(lesson9);
      if(document.getElementById("start-lesson10"))lessons.push(lesson10);
      if(document.getElementById("start-lesson11"))lessons.push(lesson11);
 if(document.getElementById("start-lesson12"))lessons.push(lesson12);
 if(document.getElementById("start-lesson13"))lessons.push(lesson13);
      try { if(!localStorage.getItem("duolearn_curriculum_v2")) { if(localStorage.getItem("duolearn_lesson6_done")==="true") { localStorage.setItem("duolearn_lesson7_done","true"); localStorage.removeItem("duolearn_lesson6_done"); } localStorage.setItem("duolearn_curriculum_v2","true"); } } catch(_) {}
      const completedLessons=new Set();
      for(let n=1;n<=lessons.length;n++){
        try{if(window.duolearnAccount ? window.duolearnAccount.hasLesson(n) : localStorage.getItem("duolearn_lesson"+n+"_done")==="true")completedLessons.add(n);}catch(_){}
      }
      function isUnlocked(n){return n===1||completedLessons.has(n)||completedLessons.has(n-1);}
      function refreshLessonLocks(){
        for(let n=1;n<=lessons.length;n++){
          const btn=document.getElementById(n===1?"start-lesson":"start-lesson"+n);
          const status=document.getElementById(n===1?"lesson-status":"lesson"+n+"-status");
          if(completedLessons.has(n)){markCompleted(n);btn.disabled=false;continue;}
          const unlocked=isUnlocked(n);
          btn.disabled=!unlocked;
          btn.textContent=t(unlocked?"Start lesson":"🔒 Locked");
          status.textContent=t(unlocked?"10 exercises":"Complete lesson "+(n-1)+" to unlock");
        }
      }
      function markCompleted(n){document.getElementById("lesson"+n+"-card").classList.add("completed");document.getElementById(n===1?"lesson-status":"lesson"+n+"-status").textContent=t("✓ Completed · Practice again anytime");document.getElementById(n===1?"start-lesson":"start-lesson"+n).textContent=t("Practice again");}
      let i=0, mistakes=0;
      function distance(a,b){let row=Array.from({length:b.length+1},(_,k)=>k);for(let x=1;x<=a.length;x++){let next=[x];for(let y=1;y<=b.length;y++)next[y]=Math.min(next[y-1]+1,row[y]+1,row[y-1]+(a[x-1]===b[y-1]?0:1));row=next;}return row[b.length];}
      const norm=s=>s.trim().toLocaleLowerCase("de").replace(/[.!?]+$/,"").replace(/\s+/g," ");
      const speak=playGerman;
      function button(label,fn,cls=""){const b=document.createElement("button");b.textContent=t(label);b.className=cls;b.onclick=fn;return b;}
      function showHome(){lesson.hidden=true;home.hidden=false;document.getElementById("bottom-nav").hidden=false;}
      document.getElementById("exit-lesson").onclick=showHome;
      function startLesson(n){
        if(!isUnlocked(n))return;
        currentLesson=n;qs=lessons[n-1].slice();
        home.hidden=true;lesson.hidden=false;document.getElementById("bottom-nav").hidden=true;i=0;mistakes=0;
        render();
      }
      document.getElementById("start-lesson").onclick=()=>startLesson(1);
      document.getElementById("start-lesson2").onclick=()=>startLesson(2);
      document.getElementById("start-lesson3").onclick=()=>startLesson(3);
      document.getElementById("start-lesson4").onclick=()=>startLesson(4);
      if(document.getElementById("start-lesson5"))document.getElementById("start-lesson5").onclick=()=>startLesson(5);
      if(document.getElementById("start-lesson6"))document.getElementById("start-lesson6").onclick=()=>startLesson(6);
      for(let n=7;n<=13;n++){const btn=document.getElementById("start-lesson"+n);if(btn)btn.onclick=()=>startLesson(n);}
      function celebrate(){
        if(window.matchMedia("(prefers-reduced-motion: reduce)").matches)return;
        const canvas=document.createElement("canvas");
        canvas.setAttribute("aria-hidden","true");
        Object.assign(canvas.style,{position:"fixed",inset:"0",width:"100%",height:"100%",pointerEvents:"none",zIndex:"9999"});
        document.body.append(canvas);
        const ctx=canvas.getContext("2d");if(!ctx){canvas.remove();return;}
        const width=canvas.width=innerWidth,height=canvas.height=innerHeight;
        const colors=["#6366f1","#22c55e","#f59e0b","#ec4899","#38bdf8"];
        const particles=[];
        for(let i=0;i<100;i++)particles.push({x:Math.random()*width,y:-Math.random()*height*.5,vx:(Math.random()-.5)*5,vy:2+Math.random()*4,c:colors[i%5],size:4+Math.random()*6,burst:false});
        for(let j=0;j<3;j++){const x=width*(.2+j*.3),y=height*(.25+Math.random()*.2);for(let i=0;i<24;i++){const a=i*Math.PI/12;particles.push({x,y,vx:Math.cos(a)*(2+Math.random()*4),vy:Math.sin(a)*(2+Math.random()*4),c:colors[(i+j)%5],size:3,burst:true});}}
        const start=performance.now();let last=start;
        function frame(now){const dt=Math.min(2,(now-last)/16.67);last=now;const elapsed=now-start;ctx.clearRect(0,0,width,height);ctx.globalAlpha=Math.max(0,Math.min(1,(2200-elapsed)/500));for(const p of particles){p.x+=p.vx*dt;p.y+=p.vy*dt;p.vy+=(p.burst?.045:.025)*dt;ctx.fillStyle=p.c;ctx.fillRect(p.x,p.y,p.size,p.burst?p.size:p.size*.55);}if(elapsed<2200)requestAnimationFrame(frame);else canvas.remove();}
        requestAnimationFrame(frame);
      }
      function playSuccess(){
        try{const AudioContextClass=window.AudioContext||window.webkitAudioContext;if(!AudioContextClass)return;const ac=new AudioContextClass();ac.resume().then(()=>{[523.25,659.25,783.99,1046.5].forEach((freq,i)=>{const osc=ac.createOscillator(),gain=ac.createGain(),t=ac.currentTime+i*.12;osc.type="sine";osc.frequency.value=freq;gain.gain.setValueAtTime(0,t);gain.gain.linearRampToValueAtTime(.055,t+.025);gain.gain.exponentialRampToValueAtTime(.001,t+.22);osc.connect(gain);gain.connect(ac.destination);osc.start(t);osc.stop(t+.23);if(i===3)osc.onended=()=>ac.close();});}).catch(()=>ac.close());}catch(_){}
      }
      function render(){
        window.scrollTo(0,0);
        if(i===qs.length){
          area.innerHTML="<h2>"+t("Lesson complete! 🎉")+"</h2><p>"+t("10 of 10 exercises completed.")+"</p><p>"+t("Attempts to improve: "+mistakes)+"</p>";
          try{if(window.duolearnAccount)window.duolearnAccount.complete(currentLesson);else localStorage.setItem("duolearn_lesson"+currentLesson+"_done","true")}catch(_){}
          completedLessons.add(currentLesson);
          refreshLessonLocks();
          celebrate();playSuccess();
          area.append(button("Back to home",showHome));return;
        }
        const q=qs[i];area.innerHTML="<small>"+t(i<10?"EXERCISE "+(i+1)+" / 10":"REVIEW "+(i-9)+" / "+(qs.length-10))+"</small><div class='progress-track'><div style='width:"+Math.floor(i/qs.length*100)+"%'></div></div><h2></h2><div class='exercise'></div><p role='status'></p>";
        area.querySelector("h2").textContent=q.type==="match"?t("Match the words"):q.type==="choice"?t("Choose the correct response"):localPrompt(q.q);
        const body=area.querySelector(".exercise"), feedback=area.querySelector("[role=status]");
        if(q.hint){const tip=document.createElement("p");tip.className="subtitle";tip.style.margin="0 0 6px";if(q.type==="match"){tip.textContent=matchHint(q.hint);body.append(tip);}else{tip.textContent=t(q.type==="write"?"Hint: starts with "+Array.from(q.a)[0]+".":q.type==="build"?"Hint: the sentence contains "+q.a.trim().split(/\s+/).length+" words.":"Hint: listen to the question and think about the words from earlier exercises.");tip.hidden=true;const toggle=button("Show hint",()=>{tip.hidden=!tip.hidden;toggle.textContent=t(tip.hidden?"Show hint":"Hide hint");toggle.setAttribute("aria-expanded",String(!tip.hidden));},"answer-choice");toggle.setAttribute("aria-expanded","false");body.append(toggle,tip);}}
        const germanReply=q.type==="choice"&&["Hallo!","Danke!","Tschüss!","Guten Morgen!","Vill du tacka nej?"].includes(q.q);
        const answerLabel=s=>q.type==="choice"&&!germanReply?meaning(s):s;
        let solved=false;
        function check(a){
          if(solved)return;
          const germanKeyboard=s=>norm(s).normalize("NFC").replace(/ä/g,"ae").replace(/ö/g,"oe").replace(/ü/g,"ue").replace(/ß/g,"ss");
          const actual=germanKeyboard(a), expected=germanKeyboard(q.a);
          if(!actual){feedback.textContent=t("Write or choose an answer first.");feedback.style.color="#a16207";return;}
          if(actual===expected){done();return;}
          mistakes++;
          if(q.type==="write" && expected.length>=3 && distance(actual,expected)===1){
            feedback.textContent=t("Almost correct! Check your spelling and try again.");
            feedback.style.color="#a16207";return;
          }
          retryLater(t("Not quite. Correct answer: "+answerLabel(q.a)+". You will see this question again at the end."));
        }
        function retryLater(message){
          if(solved)return;solved=true;qs.push(q);
          body.querySelectorAll("button,input").forEach(el=>el.disabled=true);
          feedback.textContent=message;feedback.style.color="var(--error)";
          area.append(button("Continue",()=>{i++;render()}));
        }
        function done(){
          if(solved)return;solved=true;
          body.querySelectorAll("button,input").forEach(el=>el.disabled=true);
          feedback.textContent=t("Correct! Well done!");feedback.style.color="var(--success)";
          
          if(q.type==="write"||q.type==="build"||germanReply)area.append(button("🔊 Listen to the correct answer",()=>speak(q.a),"answer-choice"));
          area.append(button("Continue",()=>{i++;render()}));
        }
        if(q.type==="write"){const input=document.createElement("input");input.placeholder=t("Write in German");input.setAttribute("aria-label",t("Your answer"));body.append(input,button("Check answer",()=>check(input.value)));input.onkeydown=e=>{if(e.key==="Enter")check(input.value)};}
        if(q.type==="choice"){const prompt=document.createElement("p");prompt.textContent=q.q==="Vill du tacka nej?"?localPrompt(q.q):q.q;body.append(prompt);if(q.q!=="Vill du tacka nej?")body.append(button("🔊 Listen",()=>speak(q.q),"answer-choice"));q.opts.forEach(a=>body.append(button(answerLabel(a),()=>check(a),"answer-choice")));}
        if(q.type==="build"){
          const pool=["Hallo","Nein","Danke","Bitte","Ja"]; if(currentLesson>=2)pool.push("Morgen","Guten","Tschüss"); if(currentLesson>=3)pool.push("Ich","Du","bin","bist"); if(currentLesson>=4)pool.push("hier","da","müde","gut","sehr");
          const tokens=q.tokens.slice();
          if(currentLesson>=5)pool.push("hungrig","durstig","krank");
          if(currentLesson>=7)pool.push("nicht","und","dir","Wie","geht's");
          if(currentLesson>=9)pool.push("Was","ist","das");
          if(currentLesson>=11)pool.push("weiß"); if(currentLesson>=12)pool.push("Wo","Er","Sie");
          const extras=pool.filter(w=>!tokens.some(t=>norm(t)===norm(w)));
          for(let k=0;k<2;k++){const pos=Math.floor(Math.random()*extras.length);tokens.push(extras.splice(pos,1)[0]);}
          for(let k=tokens.length-1;k>0;k--){const pos=Math.floor(Math.random()*(k+1));[tokens[k],tokens[pos]]=[tokens[pos],tokens[k]];}
          let selected=[];const target=document.createElement("div"), bank=document.createElement("div");target.className=bank.className="word-bank";target.style.minHeight="48px";function draw(){target.replaceChildren();bank.replaceChildren();selected.forEach(j=>target.append(button(tokens[j],()=>{selected=selected.filter(k=>k!==j);draw()})));tokens.forEach((w,j)=>{const b=button(w,()=>{selected.push(j);draw()});b.disabled=selected.includes(j);bank.append(b);});}body.append(target,bank,button("Check answer",()=>check(selected.map(j=>tokens[j]).join(" "))));draw();}
        if(q.type==="match"){
          const grid=document.createElement("div");grid.className="match-grid";
          const sv={Hello:"Hej",Yes:"Ja",No:"Nej","Thank you":"Tack","Please / You're welcome":"Varsågod / snälla"};
          let selected=null;const matched=new Set(),left=[],right=[];
          const order=[2,0,3,1];
          function select(side,k){
            if(solved||matched.has(k))return;
            if(side==="left")speak(q.pairs[k][0]);
            if(!selected||selected.side===side){
              selected={side,k};
              left.forEach((b,j)=>b.setAttribute("aria-pressed",String(side==="left"&&j===k)));
              right.forEach((b,j)=>b.setAttribute("aria-pressed",String(side==="right"&&j===k)));
              return;
            }
            const correct=selected.k===k;
            selected=null;
            [...left,...right].forEach(b=>b.setAttribute("aria-pressed","false"));
            if(correct){
              matched.add(k);left[k].disabled=true;right[k].disabled=true;
              feedback.textContent=t("Correct match!");feedback.style.color="var(--success)";
              if(matched.size===q.pairs.length)done();
            }else{
              mistakes++;
              feedback.textContent=t("Not quite. Try matching again!");
              feedback.style.color="#a16207";
            }
          }
          for(let k=0;k<q.pairs.length;k++){
            left[k]=button(q.pairs[k][0],()=>select("left",k),"answer-choice");
            right[k]=button(meaning(q.pairs[k][1]),()=>select("right",k),"answer-choice");
            left[k].setAttribute("aria-pressed","false");right[k].setAttribute("aria-pressed","false");
          }
          for(let k=0;k<q.pairs.length;k++)grid.append(left[k],right[order[k]]);
          body.append(grid);
        }
      }
      refreshLessonLocks();
      window.addEventListener("duolearn-progress",()=>{for(let n=1;n<=lessons.length;n++)if(window.duolearnAccount.hasLesson(n))completedLessons.add(n);refreshLessonLocks();});
    })();

(() => {
      const nav=document.getElementById("bottom-nav"), home=document.getElementById("home"), page=document.getElementById("tab-page");
      const tabs={texts:["Texts","Read short dialogues using words you have already practiced."],quiz:["Quiz","Review words and phrases from your lessons."],flashcards:["Flashcards","Choose a section and try to remember the meaning before flipping the card."],settings:["Settings","Manage your settings and learn about privacy."]};
      const showDialog=open=>{document.getElementById("texts-list").hidden=!!open;document.getElementById("dialog-detail").hidden=open!==true;const second=document.getElementById("dialog-detail-2");if(second)second.hidden=open!==2;const third=document.getElementById("dialog-detail-3");if(third)third.hidden=open!==3;};
      const reviewQuizzes=[{"title":"Greetings & basics","range":"Lessons 1–4","questions":[["What does this mean?","Hallo",["Hej","Nej","Tack"],0],["Choose the German translation.","Tack",["Nein","Danke","Hallo"],1],["What does this mean?","Tschüss",["God morgon","Ja","Hej då"],2],["Choose the German translation.","God morgon",["Guten Morgen","Nein danke","Ja bitte"],0],["What does this mean?","Ja",["Nej","Ja","Hej"],1],["Choose the German translation.","Nej, tack.",["Ja bitte","Guten Morgen","Nein danke"],2],["What does this mean?","Ich bin",["Jag är","Du är","Jag är här"],0],["Choose the German translation.","Du är",["Ich bin","Du bist","Ich bin hier"],1],["What does this mean?","Ich bin hier",["Jag är trött","Du är där","Jag är här"],2],["What does this mean?","Sehr gut",["Mycket bra","Bra","Hej då"],0]]},{"title":"Feelings & questions","range":"Lessons 5–11","questions":[["What does this mean?","Ich bin hungrig",["Jag är törstig","Jag är hungrig","Du är hungrig"],1],["Choose the German translation.","Jag är törstig",["Ich bin krank","Ich bin hungrig","Ich bin durstig"],2],["What does this mean?","Du bist krank",["Du är sjuk","Jag är sjuk","Du är trött"],0],["Choose the German translation.","Jag är trött",["Ich bin krank","Ich bin müde","Du bist müde"],1],["What does this mean?","Wie geht's?",["Vad är det?","Och du?","Hur mår du?"],2],["Choose the German translation.","Inte bra",["Nicht gut","Sehr gut","Gut"],0],["What does this mean?","Und dir?",["Hur mår du?","Och du?","Vad är det?"],1],["Choose the German translation.","Vad är det?",["Wie geht's?","Und dir?","Was ist das?"],2],["What does this mean?","Ich weiß",["Jag vet","Jag vet inte","Jag är"],0],["Choose the German translation.","Jag vet inte",["Ich bin müde","Ich weiß nicht","Ich weiß"],1]]},{"title":"Questions & answers","range":"Lessons 7–13","questions":[["What does this mean?","Wo",["Vad","Var","Här"],1],["Choose the German translation.","Han",["Er","Sie","Ich"],0],["What does this mean?","Sie",["Du","Han","Hon"],2],["Choose the German translation.","Var är du?",["Was ist das?","Wo bist du?","Wie geht's?"],1],["What does this mean?","Er ist hier",["Han är här","Hon är här","Han är där"],0],["Choose the German translation.","Hon är där",["Er ist da","Sie ist hier","Sie ist da"],2],["What does this mean?","Ich weiß nicht",["Jag vet","Jag vet inte","Jag är trött"],1],["Choose the German translation.","Vad är det?",["Was ist das?","Und dir?","Wo bist du?"],0],["What does this mean?","Nicht gut",["Mycket bra","Bra","Inte bra"],2],["Choose the German translation.","Hon är här",["Er ist hier","Sie ist hier","Sie ist da"],1]]}];
      const reviewDialogue=[["Person A","Guten Morgen!","God morgon!"],["Person B","Hallo!","Hej!"],["Person A","Wie geht's?","Hur mår du?"],["Person B","Nicht gut.","Inte bra."],["Person B","Ich bin müde.","Jag är trött."],["Person B","Und dir?","Och du?"],["Person A","Ich bin hungrig.","Jag är hungrig."],["Person A","Tschüss!","Hej då!"],["Person B","Tschüss!","Hej då!"]];

      const el=(tag,value,cls)=>{const node=document.createElement(tag);if(value!==undefined)node.textContent=t(value);if(cls)node.className=cls;return node;};
      const action=(label,handler,cls)=>{const b=el("button",label,cls);b.type="button";b.onclick=handler;return b;};
      const textsList=document.getElementById("texts-list");
      const firstTextCard=el("section",undefined,"policy-card");
      while(textsList.firstChild)firstTextCard.append(textsList.firstChild);
      textsList.classList.remove("policy-card");
      textsList.append(firstTextCard);
      const secondTextCard=el("section",undefined,"policy-card");
      secondTextCard.append(el("small","SECTION 1 · PRE-A1"),el("h2","Ich bin müde"),el("p","Dialogue · "+reviewDialogue.length+" lines","subtitle"),action("Read the dialogue →",()=>showDialog(2)));
      textsList.append(secondTextCard);
      const secondDialog=el("section",undefined,"policy-card");
      secondDialog.id="dialog-detail-2";secondDialog.hidden=true;
      secondDialog.append(action("← Back to texts",()=>showDialog(0),"skip"),el("small","SECTION 1 · TEXT 2 · PRE-A1"),el("h2","Ich bin müde"),el("p","Words from lessons 1–8","subtitle"));
      const translations=[];
      reviewDialogue.forEach(([speaker,german,swedish],index)=>{
        const row=el("div");row.style.cssText="display:flex;align-items:center;gap:12px;margin:12px 0";
        const body=el("div");body.style.flex="1";
        const phrase=el("p");phrase.style.margin="4px 0";phrase.append(el("strong",german));
        const translation=el("p",meaning(swedish),"subtitle");translation.hidden=true;translations.push(translation);
        body.append(el("small",speaker),phrase,translation);
        const audio=action("🔊",()=>playGerman(german),"answer-choice");audio.style.cssText="width:auto;min-width:44px";audio.setAttribute("aria-label",t("Listen to line "+(index+1)));
        row.append(body,audio);secondDialog.append(row);
      });
      const translationButton=action("Show translation",()=>{
        const show=translationButton.getAttribute("aria-expanded")!=="true";
        translations.forEach(p=>p.hidden=!show);translationButton.setAttribute("aria-expanded",String(show));translationButton.textContent=t(show?"Hide translation":"Show translation");
      },"answer-choice");
      translationButton.setAttribute("aria-expanded","false");secondDialog.append(translationButton);
      document.getElementById("texts-panel").append(secondDialog);
      const thirdDialogue=[["Person A","Hallo!","Hej!"],["Person B","Guten Morgen!","God morgon!"],["Person A","Was ist das?","Vad är det?"],["Person B","Ich weiß nicht.","Jag vet inte."],["Person A","Wie geht's?","Hur mår du?"],["Person B","Sehr gut!","Mycket bra!"],["Person B","Und dir?","Och du?"],["Person A","Gut, danke.","Bra, tack."],["Person B","Tschüss!","Hej då!"],["Person A","Tschüss!","Hej då!"]];
      const thirdTextCard=el("section",undefined,"policy-card");
      thirdTextCard.append(el("small","SECTION 1 · PRE-A1"),el("h2","Was ist das?"),el("p","Dialogue · "+thirdDialogue.length+" lines","subtitle"),action("Read the dialogue →",()=>showDialog(3)));
      textsList.append(thirdTextCard);
      const thirdDialog=el("section",undefined,"policy-card");
      thirdDialog.id="dialog-detail-3";thirdDialog.hidden=true;
      thirdDialog.append(action("← Back to texts",()=>showDialog(0),"skip"),el("small","SECTION 1 · TEXT 3 · PRE-A1"),el("h2","Was ist das?"),el("p","Words from lessons 1–11","subtitle"));
      const thirdTranslations=[];
      thirdDialogue.forEach(([speaker,german,swedish],index)=>{
        const row=el("div");row.style.cssText="display:flex;align-items:center;gap:12px;margin:12px 0";
        const body=el("div");body.style.flex="1";
        const phrase=el("p");phrase.style.margin="4px 0";phrase.append(el("strong",german));
        const translation=el("p",meaning(swedish),"subtitle");translation.hidden=true;thirdTranslations.push(translation);
        body.append(el("small",speaker),phrase,translation);
        const audio=action("🔊",()=>playGerman(german),"answer-choice");audio.style.cssText="width:auto;min-width:44px";audio.setAttribute("aria-label",t("Listen to line "+(index+1)));
        row.append(body,audio);thirdDialog.append(row);
      });
      const thirdTranslationButton=action("Show translation",()=>{
        const show=thirdTranslationButton.getAttribute("aria-expanded")!=="true";
        thirdTranslations.forEach(p=>p.hidden=!show);thirdTranslationButton.setAttribute("aria-expanded",String(show));thirdTranslationButton.textContent=t(show?"Hide translation":"Show translation");
      },"answer-choice");
      thirdTranslationButton.setAttribute("aria-expanded","false");thirdDialog.append(thirdTranslationButton);
      document.getElementById("texts-panel").append(thirdDialog);
      const quizPanel=el("div");quizPanel.id="quiz-panel";quizPanel.hidden=true;
      document.getElementById("texts-panel").after(quizPanel);
      const quizList=el("div"),quizDetail=el("section",undefined,"policy-card");
      quizDetail.hidden=true;quizPanel.append(quizList,quizDetail);
      let activeQuiz=null,questionIndex=0,score=0;
      function showQuizList(){activeQuiz=null;quizList.hidden=false;quizDetail.hidden=true;quizDetail.replaceChildren();}
      reviewQuizzes.forEach((quiz,index)=>{
        const card=el("section",undefined,"policy-card");
        card.append(el("small","SECTION 1 · QUIZ "+(index+1)+" · PRE-A1"),el("h2",quiz.title),el("p",quiz.range+" · "+quiz.questions.length+" questions","subtitle"),action("Start quiz →",()=>startQuiz(quiz)));
        quizList.append(card);
      });
      function startQuiz(quiz){activeQuiz=quiz;questionIndex=0;score=0;quizList.hidden=true;quizDetail.hidden=false;renderQuiz();}
      function renderQuiz(){
        quizDetail.replaceChildren(action("← Back to quizzes",showQuizList,"skip"),el("h2",activeQuiz.title));
        if(questionIndex===activeQuiz.questions.length){
          quizDetail.append(el("h2","Quiz complete!"),el("p","Your score: "+score+" / "+activeQuiz.questions.length),action("Try again",()=>startQuiz(activeQuiz)),action("Back to quizzes",showQuizList,"answer-choice"));return;
        }
        const [prompt,rawQuestion,rawOptions,correct]=activeQuiz.questions[questionIndex];
        const toGerman=prompt==="Choose the German translation.";
        const question=toGerman?meaning(rawQuestion):rawQuestion,options=toGerman?rawOptions:rawOptions.map(meaning);
        quizDetail.append(el("p","Question "+(questionIndex+1)+" / "+activeQuiz.questions.length,"subtitle"),el("p",prompt),el("h2",question));
        const feedback=el("p");feedback.setAttribute("role","status");
        const buttons=options.map((option,index)=>action(option,()=>{
          if(buttons.some(b=>b.disabled))return;
          buttons.forEach(b=>b.disabled=true);
          const right=index===correct;if(right)score++;
          feedback.textContent=t(right?"Correct!":"Not quite. Correct answer: "+options[correct]);
          feedback.style.color=right?"var(--success)":"var(--error)";
          buttons[correct].style.borderColor="var(--success)";
          if(!right)buttons[index].style.borderColor="var(--error)";
          quizDetail.append(action(questionIndex===activeQuiz.questions.length-1?"See results":"Continue",()=>{questionIndex++;renderQuiz();}));
        },"answer-choice"));
        quizDetail.append(...buttons,feedback);
      }

      document.getElementById("open-dialog").onclick=()=>showDialog(true);
      document.getElementById("close-dialog").onclick=()=>showDialog(false);
      const dialogLines=["Hallo!","Hallo!","Wie geht's?","Gut, danke!","Und dir?","Sehr gut!","Tschüss!","Tschüss!"];
      document.querySelectorAll(".dialog-audio").forEach(btn=>btn.onclick=()=>playGerman(dialogLines[Number(btn.dataset.line)]));
      document.getElementById("dialog-translate").onclick=()=>{const btn=document.getElementById("dialog-translate");const show=btn.getAttribute("aria-expanded")!=="true";document.querySelectorAll(".dialog-translation").forEach(p=>p.hidden=!show);btn.setAttribute("aria-expanded",String(show));btn.textContent=t(show?"Hide translation":"Show translation");};
      const flashSections=[{title:"Section 1",cards:[["Hallo","Hej"],["Ja","Ja"],["Nein","Nej"],["Danke","Tack"],["Bitte","Snälla / varsågod"],["Tschüss","Hej då"],["Guten","God (i Guten Morgen)"],["Morgen","Morgon"],["ich","Jag"],["du","Du"],["bin","Är (jag)"],["bist","Är (du)"],["hier","Här"],["da","Där"],["müde","Trött"],["gut","Bra"],["sehr","Mycket"],["hungrig","Hungrig"],["durstig","Törstig"],["krank","Sjuk"],["Wie geht's?","Hur mår du?"],["nicht","Inte"],["und","Och"],["Und dir?","Och du?"],["Nicht gut","Inte bra"]]}];
      let cards=flashSections[0].cards;
      const sectionPicker=document.getElementById("flash-section");
      flashSections.forEach((section,index)=>{const option=document.createElement("option");option.value=String(index);option.textContent=t(section.title+" · "+section.cards.length+" words");sectionPicker.append(option);});
      const lessonPicker=document.getElementById("flash-lesson");
      const extraCards=[["Was","Vad"],["ist","Är"],["das","Det"],["Was ist das?","Vad är det?"],["weiß","Vet"],["Ich weiß","Jag vet"],["Ich weiß nicht","Jag vet inte"],["Wo","Var"],["Er","Han"],["Sie","Hon"],["Wo bist du?","Var är du?"]];
      const newCards=[["Er ist hier","Han är här"],["Er ist da","Han är där"],["Sie ist hier","Hon är här"],["Sie ist da","Hon är där"]];
      extraCards.push(...newCards);
      for(const card of extraCards){if(!flashSections[0].cards.some(c=>c[0].toLowerCase()===card[0].toLowerCase()))flashSections[0].cards.push(card);}
      sectionPicker.options[0].textContent=t("Section 1 · "+flashSections[0].cards.length+" words");
      const cardIndexByWord=new Map([...flashSections[0].cards,...extraCards].map(card=>[card[0].toLowerCase(),card]));
      const lessonWords=[
        ["Hallo","Ja","Nein","Danke","Bitte"],
        ["Hallo","Nein","Danke","Bitte","Tschüss","Guten","Morgen"],
        ["ich","du","bin","bist"],
        ["ich","du","bin","bist","hier","da","müde","gut"],
        ["hungrig","durstig","krank","müde","ich","du","bin","bist"],
        ["hungrig","durstig","krank","müde","ich","du","bin","bist"],
        ["Wie geht's?","gut","sehr","nicht","und","Und dir?","Nicht gut"],
        ["Wie geht's?","gut","sehr","nicht","und","Und dir?","Nicht gut","müde","krank"],
        ["Was","ist","das","Was ist das?","Hallo","Danke"],
        ["Was","ist","das","Was ist das?","Wie geht's?","Und dir?","gut","sehr","ich","bin","müde"],
        ["ich","weiß","nicht","Ich weiß","Ich weiß nicht"],
["Wo","Er","Sie","ist","hier","da","Wo bist du?","Er ist hier","Er ist da","Sie ist hier","Sie ist da"],
["Wo","Er","Sie","ist","hier","da","Wo bist du?","Er ist hier","Er ist da","Sie ist hier","Sie ist da"]
      ];
      const lessonCards=lessonWords.map(words=>words.map(word=>cardIndexByWord.get(word.toLowerCase())).filter(Boolean));
      function populateLessons(){
        lessonPicker.replaceChildren();
        const all=document.createElement("option");all.value="all";all.textContent=t("Section overview · "+flashSections[0].cards.length+" words");lessonPicker.append(all);
        lessonCards.forEach((list,index)=>{const option=document.createElement("option");option.value=String(index);option.textContent=t("Lesson "+(index+1)+" · "+list.length+" words");lessonPicker.append(option);});
        lessonPicker.value="all";
      }
      function selectCards(){
        cards=lessonPicker.value==="all"?flashSections[Number(sectionPicker.value)].cards:lessonCards[Number(lessonPicker.value)];
        cardIndex=0;flipped=false;drawCard();
      }
      populateLessons();
      sectionPicker.onchange=()=>{populateLessons();selectCards();};
      lessonPicker.onchange=selectCards;
      let cardIndex=0, flipped=false;
      function drawCard(){
        document.getElementById("flash-count").textContent=(cardIndex+1)+" / "+cards.length;
        document.getElementById("flash-word").textContent=flipped?meaning(cards[cardIndex][1]):cards[cardIndex][0];
        document.getElementById("flash-label").textContent=t(flipped?(uiLanguage==="sv"?"Swedish · Tap to flip":"English · Tap to flip"):"German · Tap to reveal the meaning");
      }
      document.getElementById("flash-face").onclick=()=>{flipped=!flipped;drawCard();};
      document.getElementById("flash-prev").onclick=()=>{cardIndex=(cardIndex+cards.length-1)%cards.length;flipped=false;drawCard();};
      document.getElementById("flash-next").onclick=()=>{cardIndex=(cardIndex+1)%cards.length;flipped=false;drawCard();};
      document.getElementById("flash-audio").onclick=()=>playGerman(cards[cardIndex][0]);
      drawCard();
      const achievements=document.getElementById("settings-achievements");
      document.getElementById("open-achievements").onclick=()=>{let unlocked=false;try{unlocked=window.duolearnAccount ? window.duolearnAccount.hasLesson(1) : localStorage.getItem("duolearn_lesson1_done")==="true";}catch(_){} document.getElementById("first-lesson-icon").style.filter=unlocked?"none":"grayscale(1)";document.getElementById("first-lesson-achievement-status").textContent=t(unlocked?"Unlocked ✓":"Locked · Complete lesson 1");let count=0;try{for(let n=1;n<=10;n++){if(window.duolearnAccount ? window.duolearnAccount.hasLesson(n) : localStorage.getItem("duolearn_lesson"+n+"_done")==="true")count++;}}catch(_){} for(const n of [5,10]){document.getElementById("achievement-"+n+"-icon").style.filter=count>=n?"none":"grayscale(1)";document.getElementById("achievement-"+n+"-status").textContent=t(count>=n?"Unlocked ✓":"Locked · "+count+"/"+n+" lessons");}page.hidden=true;achievements.hidden=false;window.scrollTo(0,0);};
      document.getElementById("back-achievements").onclick=()=>{achievements.hidden=true;page.hidden=false;window.scrollTo(0,0);};
      document.getElementById("open-policies").onclick=()=>{page.hidden=true;document.getElementById("settings-policy").hidden=false;window.scrollTo(0,0);};
      document.getElementById("back-settings").onclick=()=>{document.getElementById("settings-policy").hidden=true;page.hidden=false;window.scrollTo(0,0);};
      nav.querySelectorAll("button").forEach(button=>button.addEventListener("click",()=>{
        const key=button.dataset.page;
        document.getElementById("settings-policy").hidden=true;
        achievements.hidden=true;
        document.getElementById("settings-options").hidden=key!=="settings";
        document.getElementById("flashcards-panel").hidden=key!=="flashcards";
        document.getElementById("texts-panel").hidden=key!=="texts";
        if(key==="texts")showDialog(false);
        quizPanel.hidden=key!=="quiz";
        if(key==="quiz")showQuizList();
        home.hidden=key!=="home";page.hidden=key==="home";
        if(key!=="home"){document.getElementById("tab-heading").textContent=t(tabs[key][0]);document.getElementById("tab-description").textContent=t(tabs[key][1]);}
        nav.querySelectorAll("button").forEach(b=>b.removeAttribute("aria-current"));
        button.setAttribute("aria-current","page");window.scrollTo(0,0);
      }));
    })();

})();
