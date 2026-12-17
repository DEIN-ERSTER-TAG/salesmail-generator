import {
  FormData,
  FormatData,
  FORMAT_LABELS,
  Person,
  PRODUKTION_PREISE,
  SV_PREISE_SPRACHNACHRICHT,
  SV_PREISE_ANDERE,
  SvGebiet,
  CALENDLY_LINKS,
} from "./types";

const LINKS = {
  medienbox: "https://www.deinerstertag.de/schulen/medienbox/",
  videostunde: "https://www.deinerstertag.de/schulen/videostunde/",
  schulsuche: "https://www.deinerstertag.de/schulsuche/",
  arBeispiel: "https://youtube.com/shorts/qoy8ReZhoMY",
};

interface P {
  IhrEuer: string;
  IhnenDir: string;
  IhreEure: string;
  IhrerEurer: string;
  IhremEurem: string;
  IhrenEuren: string;
  erhaltenErhaltet: string;
  SieIhr: string;
  schauenSich: string;
}

function pron(siezen: boolean, mehrzahl = false): P {
  if (siezen) {
    return {
      IhrEuer: "Ihr",
      IhnenDir: "Ihnen",
      IhreEure: "Ihre",
      IhrerEurer: "Ihrer",
      IhremEurem: "Ihrem",
      IhrenEuren: "Ihren",
      erhaltenErhaltet: "erhalten",
      SieIhr: "Sie",
      schauenSich: "Schauen Sie sich",
    };
  }
  // Duzen, eine Person: dein/deine …
  if (!mehrzahl) {
    return {
      IhrEuer: "dein",
      IhnenDir: "dir",
      IhreEure: "deine",
      IhrerEurer: "deiner",
      IhremEurem: "deinem",
      IhrenEuren: "deinen",
      erhaltenErhaltet: "erhältst",
      SieIhr: "du",
      schauenSich: "Schau dir",
    };
  }
  // Duzen, mehrere Personen
  return {
    IhrEuer: "euer",
    IhnenDir: "euch",
    IhreEure: "eure",
    IhrerEurer: "eurer",
    IhremEurem: "eurem",
    IhrenEuren: "euren",
    erhaltenErhaltet: "erhaltet",
    SieIhr: "ihr",
    schauenSich: "Schaut euch",
  };
}

function cap(s: string): string {
  return s.charAt(0).toUpperCase() + s.slice(1);
}

function buildAnrede(personen: Person[], siezen: boolean): string {
  const active = personen.filter((p) => p.vorname.trim() || p.nachname.trim());
  if (active.length === 0) return "";
  const parts = active.map((p, i) => {
    let phrase: string;
    if (siezen) {
      phrase =
        p.geschlecht === "maennlich"
          ? `Sehr geehrter Herr ${p.nachname}`
          : `Sehr geehrte Frau ${p.nachname}`;
    } else {
      phrase = p.geschlecht === "maennlich" ? `Lieber ${p.vorname}` : `Liebe ${p.vorname}`;
    }
    return i > 0 ? phrase.charAt(0).toLowerCase() + phrase.slice(1) : phrase;
  });
  return parts.join(", ") + ",";
}

function gebietPhrase(gebiet: SvGebiet, p: P): string {
  if (gebiet === "regional") return `in ${p.IhrerEurer} Region`;
  if (gebiet === "bundesland") return `in ${p.IhremEurem} Bundesland`;
  return "bundesweit";
}

function formatPreis(n: number): string {
  return n.toLocaleString("de-DE");
}

function beispielZeile(f: FormatData): string | null {
  if (!f.beispielTitel) return null;
  const url = f.beispielLink
    ? (f.beispielLink.startsWith("http") ? f.beispielLink : `https://${f.beispielLink}`)
    : "";
  return `BEISPIELPRODUKTION: ${url ? `[${f.beispielTitel}](${url})` : f.beispielTitel}`;
}

function buildBerufsmediumSection(formate: FormatData[], p: P): string {
  const bullet = formate.length > 1 ? "▪ " : "";
  const lines: string[] = [];
  lines.push(`${cap(p.IhrEuer)} Berufsmedium`);

  formate.forEach((f) => {
    lines.push("");
    if (f.type === "sprachnachricht") {
      lines.push(
        `${bullet}**Sprachnachricht:** ${cap(p.IhreEure)} Azubis stellen ${p.IhrenEuren} Beruf per Sprachnachricht vor, selbst eingesprochen oder KI-gestützt. Dazu wird ${p.IhrEuer} Beruf in unseren **Mini-Games** und im **Azubi-Chat** erlebbar.`
      );
    }
    if (f.type === "kurzerklart") {
      lines.push(
        `${bullet}**#kurzerklärt:** ${cap(p.IhrEuer)} Ausbildungsberuf kompakt und unterhaltsam erklärt. Wir übernehmen die komplette Produktion.`
      );
      const bsp = beispielZeile(f);
      if (bsp) lines.push(bsp);
    }
    if (f.type === "360grad") {
      lines.push(
        `${bullet}**360-Grad-Rundgang:** Authentische Einblicke in ${p.IhreEure} Ausbildungs- und Betriebsräume. Gerne schicke ich ${p.IhnenDir} unsere VR-Brille für 2 bis 3 Wochen zum Testen zu.`
      );
      const bsp = beispielZeile(f);
      if (bsp) lines.push(bsp);
    }
    if (f.type === "ar-avatar") {
      lines.push(
        `${bullet}**AR-Avatar:** Aus einer GameCard in ${p.IhrerEurer} CI „ersteht“ ein 3D-Avatar ${p.IhrerEurer} Azubis auf, nutzbar in der Schule, auf Messen und zu Hause. ${p.schauenSich} gerne ein [BEISPIELVIDEO](${LINKS.arBeispiel}) an.`
      );
    }
  });

  return lines.join("\n");
}

// Partnerschulen-Satz ohne Schlusspunkt; die Schulsuche wird angehängt.
function buildPartnerschulenText(data: FormData, siezen: boolean, mehrzahl: boolean): string {
  if (data.partnerschulenModus === "regional") {
    const umkreis = data.partnerschulenUmkreis || "??";
    const ort = data.partnerschulenOrt || "??";
    const anzahl = data.partnerschulenAnzahl || "??";
    const standortGen = siezen ? "Ihres" : mehrzahl ? "eures" : "deines";
    return `Im ${umkreis} km Umkreis ${standortGen} Standorts in ${ort} sind das bereits über **${anzahl} Partnerschulen**`;
  }
  if (data.partnerschulenModus === "bundesland") {
    const bl = data.partnerschulenBundesland || "??";
    const anzahl = data.partnerschulenBundeslandAnzahl || "??";
    return `In ${bl} arbeiten wir derzeit mit **${anzahl} Schulen** zusammen`;
  }
  if (data.partnerschulenModus === "deutschlandweit") {
    return "In Deutschland arbeiten wir mit **8.800 Schulen** (von insgesamt **13.000 Oberschulen**) zusammen";
  }
  return "";
}

function buildSVSection(gebiet: SvGebiet, p: P, partnerschulenText: string): string {
  const phrase = gebietPhrase(gebiet, p);
  const schulsuche = partnerschulenText
    ? `${partnerschulenText} ([Schulsuche](${LINKS.schulsuche})).`
    : `Welche Schulen ${phrase} aktiv sind, zeigt unsere [Schulsuche](${LINKS.schulsuche}).`;

  return [
    "Unsere Schulvermarktung",
    "",
    `${cap(p.IhreEure)} Medien erreichen Schüler*innen ${phrase} über unsere [Medienbox](${LINKS.medienbox}), die [Videostunde](${LINKS.videostunde}) und die Berufsberatung der Arbeitsagenturen. Ein Schülerkontakt kostet so bis zu 90 % weniger als auf Schülermessen. ${schulsuche}`,
  ].join("\n");
}

function svPreisFuerFormat(type: FormatData["type"], svGebiet: SvGebiet): number {
  return type === "sprachnachricht"
    ? SV_PREISE_SPRACHNACHRICHT[svGebiet]
    : SV_PREISE_ANDERE[svGebiet];
}

function buildKostenSection(formate: FormatData[], svGebiet: SvGebiet): string {
  const lines: string[] = ["Kosten (netto)", ""];
  formate.forEach((f, i) => {
    const prod = PRODUKTION_PREISE[f.type];
    const sv = svPreisFuerFormat(f.type, svGebiet);
    if (i > 0) lines.push("");
    lines.push(FORMAT_LABELS[f.type]);
    lines.push(`Produktion: ${formatPreis(prod)} €${prod > 0 ? " einmalig" : ""}`);
    lines.push(`Schulvermarktung: ${formatPreis(sv)} € jährlich`);
  });
  lines.push("");
  lines.push("Die Laufzeit der Schulvermarktung beträgt 12 Monate.");
  return lines.join("\n");
}

export function generateEmail(data: FormData): { betreff: string; text: string } {
  const active = data.personen.filter((person) => person.vorname.trim() || person.nachname.trim());
  const mehrzahl = active.length > 1;
  const siezen = data.anredeSiezen;
  const p = pron(siezen, mehrzahl);
  const anrede = buildAnrede(data.personen, siezen);
  const hasFormate = data.formate.length > 0;
  const lines: string[] = [];

  if (anrede) lines.push(anrede);
  lines.push("");
  lines.push(
    "vielen Dank für das sehr nette Gespräch zu DEIN ERSTER TAG, dem größten Schulprogramm für Berufsorientierung in Deutschland."
  );
  lines.push("Hier die wichtigsten Infos im Überblick:");

  if (data.praesentation) {
    const praesi = siezen ? "Ihre Präsentation" : mehrzahl ? "Eure Präsentation" : "Deine Präsentation";
    lines.push("");
    lines.push(praesi);
    lines.push("");
    lines.push(`[${data.praesentation.url}](${data.praesentation.url})`);
    lines.push(`Passwort: ${data.praesentation.password}`);
  }

  if (hasFormate) {
    lines.push("");
    lines.push(buildBerufsmediumSection(data.formate, p));
  }

  lines.push("");
  lines.push(buildSVSection(data.svGebiet, p, buildPartnerschulenText(data, siezen, mehrzahl)));

  if (hasFormate) {
    lines.push("");
    lines.push(buildKostenSection(data.formate, data.svGebiet));
  }

  if (data.anhang) {
    lines.push("");
    lines.push(`Anbei ${p.erhaltenErhaltet} ${p.SieIhr} auch die formellen Angebote zu den o.g. Leistungen.`);
  }

  lines.push("");
  if (data.abschluss === "followup" && (data.followUpDatum || data.followUpUhrzeit)) {
    const termin = [
      data.followUpDatum,
      data.followUpUhrzeit ? `um ${data.followUpUhrzeit} Uhr` : "",
    ]
      .filter(Boolean)
      .join(" ");
    lines.push(`Ich freue mich auf unser Follow-up am ${termin}.`);
  } else if (data.abschluss === "followup") {
    // Follow-up gewählt, aber noch kein Termin: Calendly-Link anbieten
    const kalender = `[KALENDER](${CALENDLY_LINKS[data.unterschrift]})`;
    lines.push(
      siezen
        ? `Gerne stehe ich Ihnen für ein Gespräch zur Verfügung. Buchen Sie sich dazu einfach einen Termin in meinem ${kalender}.`
        : mehrzahl
          ? `Gerne stehe ich euch für ein Gespräch zur Verfügung. Bucht euch dazu einfach einen Termin in meinem ${kalender}.`
          : `Gerne stehe ich dir für ein Gespräch zur Verfügung. Buch dir dazu einfach einen Termin in meinem ${kalender}.`
    );
  } else if (siezen) {
    lines.push("Ich freue mich auf Ihr Feedback. Bei Fragen melden Sie sich gerne jederzeit.");
  } else if (mehrzahl) {
    lines.push("Ich freue mich auf euer Feedback. Bei Fragen meldet euch gerne jederzeit.");
  } else {
    lines.push("Ich freue mich auf dein Feedback. Bei Fragen melde dich gerne jederzeit.");
  }

  lines.push("");
  lines.push("Mit besten Grüßen");
  lines.push("");
  lines.push(siezen ? data.unterschrift : data.unterschrift.split(" ")[0]);

  return {
    betreff: "Ihr Angebot von DEIN ERSTER TAG",
    text: lines.join("\n"),
  };
}
