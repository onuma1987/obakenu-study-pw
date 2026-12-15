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

V6 changes:
- Question mastery tracking requires correct answers on two distinct wording variants (wordingVariantId or variantId).
- Random mode prioritizes wrong, learning, untouched, then mastered questions.
- Added subject-level mastery/review status screen.
- Retains existing IndexedDB database and stores; existing records are preserved.
- Bone award fields (firstAttemptCorrect, hintUsed) are recorded for future reward implementation; bone display/award is not yet enabled.


V7追加機能
- 学習記録に単元名・学習モード・日時・正答率・学習時間を表示
- 成績・学習分析画面を追加
- 学習回数、解答数、総合正答率、累計学習時間を集計
- 教科別正答率・習得済み問題数・累計学習時間を表示
- 最近の学習履歴を最大10回表示


V8追加機能
- ホームに骨の累計本数を表示
- 初回回答で正解かつヒント未使用の場合に通常骨を1本付与
- 2回目以降の正解は付与対象外
- 日次上限は暫定10本（DAILY_BONE_CAPで変更可能）
- IndexedDB settings内に骨残高・獲得履歴・日別集計を保存
- 骨の記録画面を追加
- ホームの知恵袋表示を「今日のことば」に整理。人物名の出典帰属は行わない
- ガウスの専用イラスト・単元/総合回ボーナス・保護者による骨管理は未実装


V9 UI修正
- ホーム画面を1画面内に収めるコンパクトなグリッドレイアウトへ変更
- 今日のことばを横幅いっぱいに配置
- 骨残高・骨の記録・学習記録・成績分析・習得度・設定を3列×2段に整理
- 教科ボタンとヒーロー画像の高さを画面に合わせて調整
- 小さい画面では2列レイアウトに切り替え
- 骨の獲得・保存ロジックはV8から維持


V10.1修正
- V10で未反映だったガウスの結果アドバイス表示を実装
- 正答率別コメントを実装
- 正式教材の全問題が習得済みになった時、単元達成ボーナス5本を1回付与
- デモ教材は単元達成ボーナス対象外
- ガウス表示は暫定犬アイコン


V11追加機能
- 単元100%達成ボーナスの獲得結果を結果画面に表示
- ボーナス履歴に単元名・教科・重複防止キーを保存
- ガウスの暫定表示アイコンを足跡に変更し、犬種を誤認させる絵文字を除去
- 正式教材（sourceStatusがdemo以外）のみ単元ボーナス対象


V12追加機能
- 学習途中のセッションをIndexedDBへ自動保存
- ホームに「続きから再開」を表示
- 再開時は最後に確定した回答の次の問題から再開
- 未確定の選択状態は保存せず、途中セッションは最大3件を保持
- 単元完了時・学習結果確定時に途中データを削除


V13追加機能
- 総合回期間（第1〜5回、第6〜10回、第11〜15回）ごとの目標設定画面
- 達成率・学習回数・学習時間の3種類の目標
- 期間別の進捗表示
- 目標は自動引継ぎせず、期間ごとに個別保存


V14追加機能
- 保護者メニューを追加
- 日本時間の日付に基づくMMDD方式のPIN確認
- 教材管理・成績確認・バックアップ等の保護者機能への入口を整理
- PINは固定保存せず、毎日変わる方式


V14 OPアニメーション更新
- 起動時に4:3のOP動画（assets/opening.mp4）を毎回再生
- 動画終了後にホーム画面へ自動遷移
- スキップ操作に対応
- iPad/iPhoneの自動再生制限に備え、初期状態はミュート。BGMは「音声を再生」をタップして有効化
- Service Workerキャッシュ名を更新


V14 BGM設定修正版
- オープニング動画はアプリ起動時に毎回再生します。
- BGMは初期設定ONです。設定画面でON/OFFを変更でき、IndexedDBに保存します。
- オープニング画面の音声設定ボタン・スキップボタンは削除しました。
- ブラウザ/iOSの自動再生制限により、音声付き再生が拒否された場合は、画面への最初のタップ時に音声再生を再試行します（操作ボタンは表示しません）。
