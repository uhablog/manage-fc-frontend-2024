import Image from "next/image";
import ArrowDownward from "@mui/icons-material/ArrowDownward";
import ArrowOutward from "@mui/icons-material/ArrowOutward";
import SportsSoccer from "@mui/icons-material/SportsSoccer";
import Star from "@mui/icons-material/Star";
import styles from "./TopPage.module.css";

const features = [
  { id: "features", title: "試合結果", label: "Match Report" },
  { id: "standings", title: "順位表", label: "Standings" },
  { id: "scorers", title: "得点ランキング", label: "Top Scorers" },
  { id: "transfers", title: "移籍ニュース", label: "Transfer News" },
];

// Public examples only. No member or tournament data is fetched on this page.
const standings = [
  { team: "港FC", won: 3, lost: 0, color: "#104c9f" },
  { team: "東ユナイテッド", won: 2, lost: 1, color: "#006958" },
  { team: "森SC", won: 1, lost: 2, color: "#c3371e" },
  { team: "月丘AC", won: 0, lost: 3, color: "#683982" },
];
const [home, east, away] = standings;
const goals = [
  { minute: 18, player: "湊", club: home },
  { minute: 54, player: "蓮", club: away },
  { minute: 89, player: "湊", club: home },
];
const winningGoal = goals[goals.length - 1];
const homeGoals = goals.filter(goal => goal.club === home);
const awayGoals = goals.filter(goal => goal.club === away);
const goalsThisMatch = goals.filter(goal => goal.player === winningGoal.player).length;
const topScorer = { name: winningGoal.player, club: home, goals: 3 + goalsThisMatch };
const scorers = [
  topScorer,
  { name: "陸", club: east, goals: 4 },
  { name: "蓮", club: away, goals: 3 },
  { name: "蒼", club: home, goals: 2 },
];

function LoginLink() {
  return (
    <a className={styles.login} href="/api/auth/login?returnTo=/conventions">
      ログイン <ArrowOutward fontSize="small" />
    </a>
  );
}

function MatchPoster() {
  return (
    <div className={styles.poster}>
      <div className={styles.cup}>Weekend Cup <span>/</span> 第3節</div>
      <div className={styles.result}>
        <div className={styles.club}>
          <Image src="/maemob-port.svg" width={96} height={108} alt="" />
          {home.team}
        </div>
        <div>
          <div className={styles.score}>{homeGoals.length}<span>–</span>{awayGoals.length}</div>
          <div className={styles.fullTime}>試合終了</div>
        </div>
        <div className={styles.club}>
          <Image src="/maemob-forest.svg" width={96} height={108} alt="" />
          {away.team}
        </div>
      </div>
      <div className={styles.scorers}>
        {[{ club: home, teamGoals: homeGoals }, { club: away, teamGoals: awayGoals }].map(({ club, teamGoals }) => (
          <span key={club.team}>
            <SportsSoccer fontSize="inherit" />
            {teamGoals.map(goal => `${goal.minute}′ ${goal.player}`).join("　")}
          </span>
        ))}
      </div>
    </div>
  );
}

function FeatureLabel({ index }: { index: number }) {
  const feature = features[index];
  return (
    <div className={styles.label}>
      <span>0{index + 1}</span> {feature.label} <b>{feature.title}</b>
    </div>
  );
}

function MatchReport() {
  return (
    <section id="features" className={styles.report}>
      <Image
        className={styles.photo}
        src="/maemob-goal.webp"
        width={1536}
        height={1024}
        unoptimized
        alt="決勝点を決め、両腕を広げる港FCの背番号9、湊"
      />
      <div>
        <FeatureLabel index={0} />
        <h2>激闘の90分を振り返る。</h2>
        <p>一度は追いつかれた港FC。試合終了間際、再びゴールを奪ったのは、先制点を決めた湊だった。</p>
        <ol className={styles.timeline}>
          {goals.map(goal => (
            <li key={goal.minute}>
              <strong>{goal.minute}′</strong>
              <SportsSoccer fontSize="small" />
              <b>{goal.player}</b>
              <span>{goal.club.team}</span>
              <i style={{ backgroundColor: goal.club.color }} />
            </li>
          ))}
        </ol>
        <p>得点やアシストを記録すると、試合の流れを時系列で振り返れます。確定した結果は画像にして仲間と共有できます。</p>
      </div>
    </section>
  );
}

function Tables() {
  return (
    <div className={styles.tables}>
      <section id="standings">
        <FeatureLabel index={1} />
        <h2>{home.team}、{home.won}連勝で首位に。</h2>
        <table aria-label="WEEKEND CUP 第3節終了時の順位表">
          <thead>
            <tr><th>順位</th><th>チーム</th><th>試合</th><th>勝</th><th>敗</th><th>勝点</th></tr>
          </thead>
          <tbody>
            {standings.map(({ team, won, lost, color }, index) => (
              <tr key={team}>
                <td>{index + 1}</td>
                <th scope="row"><i style={{ backgroundColor: color }} />{team}</th>
                <td>{won + lost}</td><td>{won}</td><td>{lost}</td><td>{won * 3}</td>
              </tr>
            ))}
          </tbody>
        </table>
        <p>試合を確定すると勝点や得失点差が順位表に反映されます。</p>
      </section>
      <section id="scorers">
        <FeatureLabel index={2} />
        <h2>{topScorer.name}、{goalsThisMatch}ゴールで通算{topScorer.goals}得点。</h2>
        <table aria-label="WEEKEND CUP 第3節終了時の得点ランキング">
          <thead>
            <tr><th>順位</th><th>選手</th><th>チーム</th><th>得点</th></tr>
          </thead>
          <tbody>
            {scorers.map(({ name, club, goals }, index) => (
              <tr key={name}>
                <td>{index + 1}</td><th scope="row">{name}</th>
                <td><i style={{ backgroundColor: club.color }} />{club.team}</td><td>{goals}</td>
              </tr>
            ))}
          </tbody>
        </table>
        <p>得点のほか、アシストやマン・オブ・ザ・マッチの回数でも選手を比較できます。</p>
      </section>
    </div>
  );
}

export const TopPageComponent = () => {
  return (
    <div className={styles.page} lang="ja" id="top">
      <header className={styles.header}>
        <div className={styles.masthead}>
          <a href="#top" className={styles.brand}>MaeMob</a>
          <nav aria-label="特集">
            {features.map(({ id, title }) => <a key={id} href={`#${id}`}>{title}</a>)}
          </nav>
          <LoginLink />
        </div>
      </header>
      <main>
        <div className={styles.cover}>
          <div>
            <div className={styles.kicker}>FC24 <span>/</span> Match Report</div>
            <h1>決勝点は、<br /><em>{winningGoal.minute}分。</em></h1>
            <p>あの一戦を、仲間と何度でも。<br />MaeMobでFC24の試合を記録して、<br />大会の順位や個人成績を振り返ろう。</p>
            <a className={styles.read} href="#features">特集を読む <ArrowDownward fontSize="small" /></a>
          </div>
          <MatchPoster />
        </div>
        <div className={styles.byline}>
          <div><Star fontSize="small" /><span>Player of the Match</span><b>{winningGoal.player}</b>9.2</div>
          <small>架空の大会を使った表示例</small>
        </div>
        <MatchReport />
        <Tables />
        <section id="transfers" className={styles.transfer}>
          <div>
            <FeatureLabel index={3} />
            <h2>湊の新天地が決定。</h2>
            <p>大会で{topScorer.goals}得点を挙げた湊が、ユウからソラへ移籍。次の大会でこのストライカーをどう起用するか、ソラの采配に注目だ。</p>
            <p>選手の保有者が変わると、移籍ニュースが自動で掲載されます。発表画像を保存して、仲間に知らせましょう。</p>
          </div>
          <div className={styles.transferGraphic} aria-hidden="true">
            <div>Transfer<br />News</div>
            <span>ユウ　→　ソラ</span>
          </div>
        </section>
        <section className={styles.invite}>
          <h2>次の主役は、<wbr />あなたたちだ。</h2>
          <p>大会とチームを登録して、試合の経過を記録。<br />試合後は仲間と順位や個人成績を振り返ろう。</p>
          <LoginLink />
          <small>大会の利用には組織への所属が必要です。</small>
        </section>
      </main>
      <footer className={styles.footer}>
        <a href="#top" className={styles.brand}>MaeMob</a>
        <a href="#top">ページ上部へ ↑</a>
      </footer>
    </div>
  );
};
