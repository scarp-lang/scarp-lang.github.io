import Base from "../layouts/Base.tsx";
import {
  firstRunReceipt,
  guideCards,
  guideCommands,
  guideGroups,
  type GuideCard,
  type GuideCommandId,
  type LocalText,
} from "../data/first-run-guide.ts";
import { initialSelection, projectCommand } from "../lib/first-run-state.ts";

function Words({ value }: { value: LocalText }) {
  return (
    <>
      <span data-fr-lang="en">{value.en}</span>
      <span data-fr-lang="hi" lang="hi">{value.hi}</span>
    </>
  );
}

function Label({
  htmlFor,
  value,
}: {
  htmlFor: string;
  value: LocalText;
}) {
  return (
    <label htmlFor={htmlFor} className="first-run-label">
      <Words value={value} />
    </label>
  );
}

function Topics() {
  return (
    <nav className="first-run-topics" aria-label="Troubleshooting topics">
      <p className="first-run-small-heading">
        <Words value={{ en: "Jump to a symptom", hi: "लक्षण चुनें" }} />
      </p>
      <ul>
        {guideCards.map(card => (
          <li key={card.id}>
            <a href={`#guide-${card.id}`} data-fr-topic={card.id}>
              <Words value={card.title} />
            </a>
          </li>
        ))}
      </ul>
    </nav>
  );
}

function Filters() {
  return (
    <section
      className="first-run-controls"
      id="first-run-controls"
      aria-labelledby="first-run-controls-heading"
      data-fr-controls=""
      hidden
    >
      <div className="first-run-control-heading">
        <h2 id="first-run-controls-heading">
          <Words value={{ en: "Find a next check", hi: "अगली जाँच खोजें" }} />
        </h2>
        <p>
          <Words value={{
            en: "These selectors alter what you see here. They do not run commands or send your choices anywhere.",
            hi: "ये विकल्प केवल इस पेज पर दिखाई गई जानकारी बदलते हैं। कमांड नहीं चलाते और विकल्प कहीं नहीं भेजते।",
          }} />
        </p>
      </div>
      <div className="first-run-fields">
        <div className="first-run-field">
          <Label htmlFor="fr-language" value={{ en: "Guide language", hi: "गाइड की भाषा" }} />
          <select id="fr-language" data-fr-language="" defaultValue="en">
            <option value="en">English</option>
            <option value="hi" lang="hi">हिन्दी</option>
          </select>
        </div>
        <div className="first-run-field">
          <Label htmlFor="fr-area" value={{ en: "Topic", hi: "विषय" }} />
          <select id="fr-area" data-fr-group="" defaultValue="all">
            <option value="all" data-fr-en="All topics" data-fr-hi="सभी विषय">All topics</option>
            {Object.entries(guideGroups).map(([id, text]) => (
              <option key={id} value={id} data-fr-en={text.en} data-fr-hi={text.hi}>
                {text.en}
              </option>
            ))}
          </select>
        </div>
        <div className="first-run-field first-run-field-wide">
          <Label htmlFor="fr-symptom" value={{ en: "Observed symptom", hi: "दिख रहा लक्षण" }} />
          <select id="fr-symptom" data-fr-symptom="" defaultValue="all">
            <option value="all" data-fr-en="All symptoms in this topic" data-fr-hi="इस विषय के सभी लक्षण">
              All symptoms in this topic
            </option>
            {guideCards.map(card => (
              <option key={card.id} value={card.id} data-fr-en={card.title.en} data-fr-hi={card.title.hi}>
                {card.title.en}
              </option>
            ))}
          </select>
        </div>
        <div className="first-run-field">
          <Label htmlFor="fr-terminal" value={{ en: "Terminal", hi: "टर्मिनल" }} />
          <select id="fr-terminal" data-fr-terminal="" defaultValue="powershell">
            <option value="powershell">Windows PowerShell</option>
            <option value="posix">Linux / macOS shell</option>
          </select>
        </div>
        <div className="first-run-field">
          <Label htmlFor="fr-launcher" value={{ en: "Interpreter location", hi: "इंटरप्रेटर का स्थान" }} />
          <select id="fr-launcher" data-fr-launcher="" defaultValue="path">
            <option value="path" data-fr-en="Available on PATH" data-fr-hi="PATH में उपलब्ध">Available on PATH</option>
            <option value="beside" data-fr-en="In the current terminal folder" data-fr-hi="वर्तमान टर्मिनल फ़ोल्डर में">
              In the current terminal folder
            </option>
          </select>
        </div>
      </div>
      <div className="first-run-status-row">
        <p id="fr-status" data-fr-status="" role="status" aria-live="polite" aria-atomic="true" />
        <div className="first-run-control-actions">
          <button type="button" className="first-run-button" data-fr-reset="">
            <Words value={{ en: "Clear choices", hi: "विकल्प साफ़ करें" }} />
          </button>
          <a className="first-run-button" href="/first-run/" data-fr-share="">
            <Words value={{ en: "Link to these choices", hi: "इन विकल्पों का लिंक" }} />
          </a>
        </div>
      </div>
    </section>
  );
}

function CommandLine({ id }: { id: GuideCommandId }) {
  const known = guideCommands[id];
  const projected = projectCommand(id, initialSelection);
  const execution = known.effect === "runs-code";
  return (
    <li className="first-run-command" data-fr-command={id}>
      <div className="first-run-command-head">
        <strong><Words value={known.title} /></strong>
        <span className={execution ? "first-run-effect is-exec" : "first-run-effect"}>
          <Words value={execution
            ? { en: "Runs Scarp code", hi: "Scarp कोड चलता है" }
            : { en: "Inspection only", hi: "केवल जाँच" }} />
        </span>
      </div>
      <div className="first-run-code-row">
        <pre><code data-fr-command-text="">{projected.text}</code></pre>
        <button type="button" className="first-run-button" data-fr-copy="" hidden>
          <Words value={{ en: "Copy command", hi: "कमांड कॉपी करें" }} />
        </button>
      </div>
      <p className="first-run-command-context">
        <span data-fr-command-directory="">{projected.workingDirectory}</span>.
        {" "}<span data-fr-command-condition="">{projected.condition}</span>
      </p>
    </li>
  );
}

function IssueCard({ card }: { card: GuideCard }) {
  return (
    <article
      className="first-run-card"
      id={`guide-${card.id}`}
      aria-labelledby={`guide-title-${card.id}`}
      data-fr-card={card.id}
    >
      <header className="first-run-card-heading">
        <p className="first-run-kicker"><Words value={guideGroups[card.group]} /></p>
        <h3 id={`guide-title-${card.id}`}><Words value={card.title} /></h3>
        <p><Words value={card.observation} /></p>
      </header>
      <div className="first-run-card-content">
        <section aria-labelledby={`guide-checks-${card.id}`}>
          <h4 id={`guide-checks-${card.id}`}>
            <Words value={{ en: "What to check", hi: "क्या जाँचें" }} />
          </h4>
          <ol className="first-run-checks">
            {card.checks.map((check, index) => (
              <li key={index}><Words value={check} /></li>
            ))}
          </ol>
        </section>
        <dl className="first-run-decisions">
          <div>
            <dt><Words value={{ en: "Next safe step", hi: "अगला सुरक्षित कदम" }} /></dt>
            <dd><Words value={card.next} /></dd>
          </div>
          <div>
            <dt><Words value={{ en: "Avoid this shortcut", hi: "यह शॉर्टकट न लें" }} /></dt>
            <dd><Words value={card.avoid} /></dd>
          </div>
        </dl>
        <section aria-labelledby={`guide-commands-${card.id}`}>
          <h4 id={`guide-commands-${card.id}`}>
            <Words value={{ en: "Example terminal commands", hi: "उदाहरण टर्मिनल कमांड" }} />
          </h4>
          <ol className="first-run-command-list">
            {card.commands.map(id => <CommandLine key={id} id={id} />)}
          </ol>
        </section>
        <p className="first-run-more"><a href={card.guide.href}><Words value={card.guide.text} /></a></p>
      </div>
    </article>
  );
}

function Boundaries() {
  return (
    <section className="first-run-boundaries" aria-labelledby="first-run-evidence">
      <h2 id="first-run-evidence"><Words value={{ en: "What was checked", hi: "किसकी पुष्टि हुई" }} /></h2>
      <p>
        <Words value={{
          en: "The command recipes target one pinned interpreter release. They are not a live check of your machine, and they do not change the site's older review snapshots.",
          hi: "ये कमांड एक तय इंटरप्रेटर रिलीज़ के लिए हैं। ये आपके कंप्यूटर की लाइव जाँच नहीं करते और वेबसाइट के पुराने समीक्षा स्नैपशॉट नहीं बदलते।",
        }} />
      </p>
      <dl>
        <div>
          <dt><Words value={{ en: "Command reference", hi: "कमांड संदर्भ" }} /></dt>
          <dd><a href={firstRunReceipt.release}>Scarp {firstRunReceipt.tag}</a></dd>
        </div>
        <div>
          <dt><Words value={{ en: "Windows package checked", hi: "जाँचा Windows पैकेज" }} /></dt>
          <dd><code>{firstRunReceipt.windowsArchive}</code></dd>
        </div>
        <div>
          <dt>SHA-256</dt>
          <dd><code>{firstRunReceipt.windowsArchiveSha256}</code></dd>
        </div>
      </dl>
      <p>
        <Words value={{
          en: "Use the command labeled inspection first. In particular, scarp verify does not run normal program statements; scarp exec and a project test run do.",
          hi: "पहले केवल जाँच वाली कमांड इस्तेमाल करें। scarp verify सामान्य प्रोग्राम स्टेटमेंट नहीं चलाता; scarp exec और प्रोजेक्ट टेस्ट चलाते हैं।",
        }} />
      </p>
      <a href="/compatibility/"><Words value={{ en: "Read the separate compatibility evidence", hi: "अलग अनुकूलता प्रमाण देखें" }} /></a>
    </section>
  );
}

export default function FirstRunPage() {
  return (
    <Base
      title="Scarp first-run troubleshooting"
      description="Use a practical English and Hindi guide to identify common Scarp interpreter, project, test and output problems without running anything in your browser."
    >
      <div className="wrap first-run-page" data-first-run="">
        <header className="first-run-hero">
          <p className="eyebrow">Scarp tools</p>
          <h1><Words value={{ en: "Scarp first-run help", hi: "पहली बार Scarp चलाने की मदद" }} /></h1>
          <p className="lead">
            <Words value={{
              en: "Pick what went wrong. Start with a read-only check before changing your setup or running code.",
              hi: "दिखी समस्या चुनें। सेटअप बदलने या कोड चलाने से पहले सिर्फ़ पढ़ने वाली जाँच करें।",
            }} />
          </p>
          <div className="first-run-badges">
            <a href={firstRunReceipt.release}>Scarp {firstRunReceipt.tag}</a>
            <span><Words value={{ en: "English and हिन्दी", hi: "हिन्दी और English" }} /></span>
            <span><Words value={{ en: "No automatic execution", hi: "कोई अपने आप निष्पादन नहीं" }} /></span>
          </div>
        </header>
        <Filters />
        <div className="first-run-grid">
          <Topics />
          <section className="first-run-results" id="first-run-results" aria-labelledby="first-run-results-heading">
            <div className="first-run-section-title">
              <h2 id="first-run-results-heading">
                <Words value={{ en: "Troubleshooting guides", hi: "समस्या हल करने वाले गाइड" }} />
              </h2>
              <p data-fr-group-label="" hidden />
            </div>
            <noscript>
              <p>All guides and their PATH commands are available below. Shell previews and copy controls require JavaScript.</p>
            </noscript>
            {guideCards.map(card => <IssueCard key={card.id} card={card} />)}
          </section>
        </div>
        <Boundaries />
      </div>
    </Base>
  );
}
