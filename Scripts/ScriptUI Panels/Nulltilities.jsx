/*
 Nulltilities.jsx
 for Japanese only

 ヌルレイヤーの作成や操作に関する機能群を提供します。

 ■ ヌル化(Nullize)
 選択したレイヤーのアンカーポイントを[0,0]、不透明度を0%に設定します。

 ■ 親ヌル追加(Add Parent Null)
 選択レイヤーに対して親となるヌルレイヤーを追加し、位置・回転・スケールの値を親ヌルに設定します。
 回転・スケールの継承はチェックボックスで個別に切り替え可能です。
 プロジェクト内に"ヌル 1"が存在している必要があります。

 ■ 複数のレイヤーの中心に親ヌルを追加(Add Parent Null in Center)
 複数の選択レイヤーの中心に親となるヌルレイヤーを追加します。
 親ヌルレイヤーの位置は、アンカーポイントの中心か、バウンディングボックスの中心かを選べます。
 プロジェクト内に"ヌル 1"が存在している必要があります。

 © 2025 AQANIMATION / Kohei Mizusaki. All rights reserved.
*/

var AddParentNull_Rotation_Checked = true;
var AddParentNull_Scale_Checked = true;
var AddParentNullInCenterMode = "anchors";

var NullNamePrefix = "";
var NullNameSuffix = "_Base";

(function (thisObj) {
	thisObj.alignChildren = ["left", "top"];

	// ボタン追加:ヌル化
	var group_Nullize = thisObj.add("panel", undefined, "ヌル化");
	group_Nullize.alignChildren = ["fill", "top"];
	var btn = group_Nullize.add("button", undefined, "実行");
	btn.onClick = function () { Nulltilities_Nullize(); return; };

	// UIグループ:親ヌル追加
	var group_AddParentNull = thisObj.add("panel", undefined, "親ヌル追加");
	group_AddParentNull.alignChildren = ["fill", "top"];

	// レイヤー名のプレフィックス
	var group_NullNamePrefix = group_AddParentNull.add("group");
	group_NullNamePrefix.orientation = "row";
	group_NullNamePrefix.alignChildren = ["left", "center"];
	var label_NullNamePrefix = group_NullNamePrefix.add("statictext", undefined, "プレフィックス");
	var NullNamePrefixInput = group_NullNamePrefix.add("edittext", undefined, NullNamePrefix);
	NullNamePrefixInput.characters = 5;
	NullNamePrefixInput.onChange = function () {
		NullNamePrefix = this.text;
	}

	// レイヤー名のサフィックス
	var group_NullNameSuffix = group_AddParentNull.add("group");
	group_NullNameSuffix.orientation = "row";
	group_NullNameSuffix.alignChildren = ["left", "center"];
	var label_NullNameSuffix = group_NullNameSuffix.add("statictext", undefined, "サフィックス");
	var NullNameSuffixInput = group_NullNameSuffix.add("edittext", undefined, NullNameSuffix);
	NullNameSuffixInput.characters = 5;
	NullNameSuffixInput.onChange = function () {
		NullNameSuffix = this.text;
	}

	// UIリサイズ
	label_NullNameSuffix.preferredSize = label_NullNamePrefix.preferredSize;

	// UIグループ:チェックボックス
	var group_AddParentNullChecks = group_AddParentNull.add("group");
	group_AddParentNullChecks.alignChildren = ["fill", "center"];
	group_AddParentNullChecks.orientation = "row";

	// チェックボックス:回転
	var checkRotation = group_AddParentNullChecks.add("checkbox", undefined, "回転");
	checkRotation.value = AddParentNull_Rotation_Checked;
	checkRotation.onClick = function () {
		AddParentNull_Rotation_Checked = this.value;
	}

	// チェックボックス:スケール
	var checkScale = group_AddParentNullChecks.add("checkbox", undefined, "スケール");
	checkScale.value = AddParentNull_Scale_Checked;
	checkScale.onClick = function () {
		AddParentNull_Scale_Checked = this.value;
	}

	// 実行ボタン
	var btn = group_AddParentNull.add("button", undefined, "実行");
	btn.onClick = function () { Nulltilities_AddParentNull(); return; };
	

	// UIグループ:複数レイヤーの中心に親ヌル
	var group_AddParentNullInCenter = thisObj.add("panel", undefined, "中心に親ヌル追加");
	group_AddParentNullInCenter.alignChildren = ["fill", "top"];

	// UIグループ:ラジオボタン
	var group_AddParentNullInCenterRadio = group_AddParentNullInCenter.add("group");
	group_AddParentNullInCenterRadio.alignChildren = ["fill", "center"];
	group_AddParentNullInCenterRadio.orientation = "column";

	// ラジオボタン:アンカーポイント
	var radioAnchors = group_AddParentNullInCenterRadio.add("radiobutton", undefined, "アンカーポイント");
	radioAnchors.value = true;
	radioAnchors.onClick = function () { updateAddParentNullInCenterMode("anchors"); }

	// ラジオボタン:バウンディングボックス
	var radioBounds = group_AddParentNullInCenterRadio.add("radiobutton", undefined, "バウンディングボックス");
	radioBounds.value = false;
	radioBounds.onClick = function () { updateAddParentNullInCenterMode("bounds"); }

	// 実行ボタン
	var btn = group_AddParentNullInCenter.add("button", undefined, "実行");
	btn.onClick = function () { Nulltilities_AddParentNullInCenter(); return; };

	// 開発中につき非表示
	group_AddParentNullInCenter.visible = false;
	
	// サイズ変更に対応
	thisObj.layout.layout(true);
	thisObj.layout.resize();
	thisObj.onResizing = thisObj.onResize = function () { this.layout.resize(); };

})(this);

/*
 選択されたレイヤーを取得する
 */
function getActiveLayers() {
	var comp = app.project.activeItem;
	if ((comp === null) || !(comp instanceof CompItem)) {
		return [];
	}

	var layers = comp.selectedLayers;
	if (layers.length == 0 || layers[0] == null) {
		return [];
	}

	return layers;
}

/*
 複数レイヤーの中心に親ヌル追加のラジオボタンの状態更新
 */
function updateAddParentNullInCenterMode(mode) {
	switch (mode) {
		case "anchors" :
		case "bounds" :
			AddParentNullInCenterMode = mode;
			break;
	}
}

/*
 ボタンアクション:ヌル化
 */
function Nulltilities_Nullize() {
	var layers = getActiveLayers();
	if (layers.length == 0) {
		alert("レイヤーを選択して下さい。");
		return false;
	}

	// アンドゥグループを開始
	app.beginUndoGroup("Nullize");

	// 各レイヤーに対して処理を実行
	for (var i = 0; i < layers.length; i++) {
		var layer = layers[i];

		// AVLayerのみ処理（テキスト、シェイプ、フッテージ、プリコンポなど）
		if (layer instanceof AVLayer) {
			// アンカーポイントを [0, 0] に設定
			if (layer.anchorPoint !== null) {
				layer.anchorPoint.setValue([0, 0]);
			}

			// 透明度を 0% に設定
			if (layer.opacity !== null) {
				layer.opacity.setValue(0);
			}
		}
	}

	// アンドゥグループを終了
	app.endUndoGroup();
	return;
}

/*
 ボタンアクション:親ヌル追加
 */
function Nulltilities_AddParentNull() {
	var comp = app.project.activeItem;

	var layers = getActiveLayers();
	if (layers.length == 0) {
		alert("レイヤーを選択して下さい。");
		return false;
	}

	//Rigのソースとするフッテージを特定する
	var NullSourceName = "ヌル 1";
	var NullSourceItem = null;
	for(var i = 1; i <= app.project.items.length; ++i) {
		if(app.project.item(i).name == NullSourceName) {
			NullSourceItem = app.project.item(i);
			break;
		}
	}
	
	if(NullSourceItem == null) {
		alert(NullSourceName + "が見つかりません。");
		return false;
	}

	//アンドゥグループを開始する
	app.beginUndoGroup("Add Parent Null");

	// 各レイヤーに対して処理を実行する
	for (var i = 0; i < layers.length; i++) {
		var layer = layers[i];

		// 位置プロパティが存在しない場合、レイヤー作成自体をスキップする
		if (layer.position.value === null) {
			continue;
		}

		// レイヤー作成と基本プロパティを設定する
		var newNull = comp.layers.add(NullSourceItem);
		newNull.name = NullNamePrefix + layer.name + NullNameSuffix;
		newNull.anchorPoint.setValue([0,0]);
		newNull.opacity.setValue(0);
		newNull.threeDLayer = layer.threeDLayer;

		// 親レイヤーを設定する
		if (layer.parent) {
			newNull.parent = layer.parent;
		}

		// 各プロパティを設定する
		// 位置
		newNull.position.setValue(layer.position.value);

		// 回転
		if (layer.rotation.value !== null) {
			newNull.rotation.setValue(AddParentNull_Rotation_Checked ? layer.rotation.value : 0);
		}

		// スケール
		if (layer.scale.value !== null) {
			if (AddParentNull_Scale_Checked) {
				newNull.scale.setValue(layer.scale.value);
			} else {
				newNull.scale.setValue(newNull.threeDLayer ? [100,100,100] : [100,100]);
			}
		}

		// 親ヌルのレイヤー順を選択レイヤーの下層に設定する
		newNull.moveAfter(layer);
	
		// 親ヌルを選択レイヤーの親に設定する
		layer.parent = newNull;
	}

	//アンドゥグループを終了する
	app.endUndoGroup();
	return;
}

/*
 ボタンアクション:複数レイヤーの中心に親ヌル追加
 */
function Nulltilities_AddParentNullInCenter() {
	var comp = app.project.activeItem;
	var newRect = {"left" : null, "top" : null, "right" : null, "bottom" : null};

	var layers = getActiveLayers();
	if (layers.length == 0) {
		alert("レイヤーを選択して下さい。");
		return false;
	}

	//Rigのソースとするフッテージを特定する
	var NullSourceName = "ヌル 1";
	var NullSourceItem = null;
	for(var i = 1; i <= app.project.items.length; ++i) {
		if(app.project.item(i).name == NullSourceName) {
			NullSourceItem = app.project.item(i);
			break;
		}
	}
	
	if(NullSourceItem == null) {
		alert(NullSourceName + "が見つかりません。");
		return false;
	}

	//アンドゥグループを開始する
	app.beginUndoGroup("Add Parent Null in Center");

	// モード別で値の取得方法を切り換える
	switch (AddParentNullInCenterMode) {
		// アンカーポイントの中心
		case "anchors" :
			// 各レイヤーに対して処理を実行する
			for (var i = 0; i <= layers.length; ++i) {
				var layer = layers[i];

				// 位置プロパティが存在しない場合スキップする
				if (layer.position.value === null) {
					continue;
				}

				var anchor = layer.anchorPoint.value;
				// レイヤー座標系→コンポジション座標系に変換
				// var compPos = layer.toComp(anchor);
				var compPos = anchor;
				var x = compPos[0];
				var y = compPos[1];

				// min/max を更新
				if (newRect.left === null || x < newRect.left) newRect.left = x;
				if (newRect.right === null || x > newRect.right) newRect.right = x;
				if (newRect.top === null || y < newRect.top) newRect.top = y;
				if (newRect.bottom === null || y > newRect.bottom) newRect.bottom = y;
			}
			alert('' + newRect.left + ', ' + newRect.top + ', ' + newRect.right + ', ' + newRect.bottom);
			break;

		// バウンディングボックスの中心
		case "bounds" :
			// 各レイヤーに対して処理を実行する
			for (var i = 0; i <= layers.length; ++i) {
				var layer = layers[i];

				// 位置プロパティが存在しない場合スキップする
				if (layer.position.value === null) {
					continue;
				}

				// maskを無視したバウンディングボックスを取得
				var rect = layer.sourceRectAtTime(comp.time, false);
				// rectの各頂点をレイヤー座標からコンポジション座標に変換
				var corners = [
					[x = rect.left,              y = rect.top],
					[x = rect.left + rect.width, y = rect.top],
					[x = rect.left,              y = rect.top + rect.height],
					[x = rect.left + rect.width, y = rect.top + rect.height]
				];
				for (var c = 0; c < corners.length; c++) {
					var compCorner = layer.toComp(corners[c]);
					var cx = compCorner[0];
					var cy = compCorner[1];

					if (newRect.left === null || cx < newRect.left) newRect.left = cx;
					if (newRect.right === null || cx > newRect.right) newRect.right = cx;
					if (newRect.top === null || cy < newRect.top) newRect.top = cy;
					if (newRect.bottom === null || cy > newRect.bottom) newRect.bottom = cy;
				}
			}
			break;
	}

	// レイヤー作成と基本プロパティを設定する
	var newNull = comp.layers.add(NullSourceItem);
	newNull.name = layer.name + "Layers_Center";
	newNull.anchorPoint.setValue([0,0]);
	newNull.opacity.setValue(0);

	// 各プロパティを設定する
	// 位置
	newNull.position.setValue([(newRect.left + newRect.right) / 2, (newRect.top + newRect.bottom) / 2]);

	// 親ヌルのレイヤー順を選択レイヤーの下層に設定する
	newNull.moveAfter(layer);

	// 各レイヤーの親を設定する
	for (var i = 0; i < layers.length; i++) {
		var layer = layers[i];
		// 親ヌルを選択レイヤーの親に設定する
		layer.parent = newNull;
	}

	//アンドゥグループを終了する
	app.endUndoGroup();
	return;
}
