オバケーヌ Study PWA V5
V4を基準に、問題形式別の回答・採点処理を拡張した版です。

対応する問題形式:
- single: 単一選択
- multiple: 複数選択（正解IDの完全一致）
- true_false_combo: 正誤組合せ（選択IDの完全一致）
- text: 入力式（NFKC正規化、空白・句読点等を除去して照合）

解説は correctReason / keyPoint / wrongReason を使用します。
ヒントは hints 配列の1・2段階を表示します。
教材は content/catalog.json に登録してください。
現行サンプル教材は理科の動作確認用3問のみです。
