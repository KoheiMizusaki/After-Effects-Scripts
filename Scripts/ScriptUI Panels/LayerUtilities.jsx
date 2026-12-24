/*
 LayerUtilities.jsx
 for Japanese only

 レイヤー順

 © 2025 AQANIMATION / Kohei Mizusaki. All rights reserved.
*/

var SetInPointFrame = 0;

(function (thisObj) {

	thisObj.orientation = "column";
	thisObj.alignChildren = ["left", "top"];


	// Reverse Layers

	// UIグループ作成
	var group_ReverseLayers = thisObj.add("panel", undefined, "レイヤー逆順に");
	group_ReverseLayers.orientation = "row";
	group_ReverseLayers.alignChildren = ["left", "top"];

	// 実行ボタン
	var btn = group_ReverseLayers.add("button", undefined, "実行");
	btn.onClick = function () { ReverseLayers(); return; };

	// Chain Layers

	// UIグループ作成
	var group_ChainLayers = thisObj.add("panel", undefined, "連続で親子化");
	group_ChainLayers.orientation = "row";
	group_ChainLayers.alignChildren = ["left", "top"];

	// 実行ボタン
	var btn = group_ChainLayers.add("button", undefined, "実行");
	btn.onClick = function () { ChainLayers(); return; };


	// Set In/Out Time

	// UIグループ作成
	var group_SetInOutTime = thisObj.add("panel", undefined, "イン/アウト点をカーソル位置に移動");
	group_SetInOutTime.orientation = "row";
	group_SetInOutTime.alignChildren = ["left", "top"];

	// ボタン: In点を現在位置にスライド
	var btn = group_SetInOutTime.add("button", undefined, "|←");
	btn.onClick = function () { SetInPointToCurrentTime(); return; };

	// ボタン: Out点を現在位置にスライド
	var btn = group_SetInOutTime.add("button", undefined, "→|");
	btn.onClick = function () { SetOutPointToCurrentTime(); return; };


	// レイヤーの開始点を指定フレーム位置に
	/*
	// UIグループ作成
	var group_SetInPoint = thisObj.add("panel", undefined, "In点を指定フレームに設定");
	group_SetInPoint.orientation = "row";
	group_SetInPoint.alignChildren = ["left", "top"];

	group_SetInPoint.add("statictext", undefined, "フレーム");
	var FramesInput = group_SetInPoint.add("edittext", undefined, SetInPointFrame);
	FramesInput.characters = 4;
	FramesInput.onChange = function () { SetInPointFrame = this.text; }

	// 実行ボタン
	var btn = group_SetInPoint.add("button", undefined, "実行");
	btn.onClick = function () { SetInPoint(); return; };
	*/

	// サイズ変更に対応
	thisObj.layout.layout(true);
	thisObj.layout.resize();
	thisObj.onResizing = thisObj.onResize = function () { this.layout.resize(); };

})(this);

/*
 * 選択されたレイヤーを取得する
 * @returns {Array} 選択されたレイヤーを含む配列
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

/**
 * レイヤー配列を index 昇順または降順に並べ替えて返す
 * @param {Array} layers - レイヤー配列
 * @param {Boolean} ascending - trueなら昇順、falseなら降順
 * @returns {Array} 並べ替え済み配列
 */
function sortLayersByIndex(layers, ascending) {
	var sorted = layers.slice(); // 元配列を壊さない
	if(ascending == null) {
		ascending = true;
	}

	sorted.sort(function(a, b) {
		if (ascending) {
			return a.index - b.index; // 昇順
		} else {
			return b.index - a.index; // 降順
		}
	});

	return sorted;
}

function ReverseLayers() {
	var layers = getActiveLayers();
	if (layers.length < 2) {
		alert("レイヤーを2つ以上選択して下さい。");
		return false;
	}

	app.beginUndoGroup("Reverse Layer Order");

	// 配列をレイヤーのインデックス順に並べ替える
	var selected = sortLayersByIndex(layers);

	// レイヤーを並べ替える
	var target = selected[0];
	for (var i = 1; i < selected.length; i++) {
		selected[i].moveBefore(target);
		target = selected[i];
	}

	app.endUndoGroup();
}

function ChainLayers() {
	var layers = getActiveLayers();
	if (layers.length < 2) {
		alert("レイヤーを2つ以上選択して下さい。");
		return false;
	}

	app.beginUndoGroup("Chain Layers");

	// レイヤーを並べ替える
	for (var i = 1; i < layers.length; i++) {
		layers[i].parent = layers[i - 1];
	}

	app.endUndoGroup();
}

function SetInPointToCurrentTime() {
	var layers = getActiveLayers();
	if (layers.length == 0) {
		alert("レイヤーを選択して下さい。");
		return false;
	}

	var comp = app.project.activeItem;

	// 最初のIn点を取得する
	var FirstInPoint = null;
	for (var i = 0; i < layers.length; ++i) {
		var layer = layers[i];
		FirstInPoint = FirstInPoint == null ? layer.inPoint : Math.min(FirstInPoint, layer.inPoint);
	}
	var offset = comp.time - FirstInPoint;

	// アンドゥグループを開始
	app.beginUndoGroup("Set In Point To Current Time");

	// レイヤーごとに処理を実行する
	for (var i = 0; i < layers.length; ++i) {
		var layer = layers[i];
		layer.startTime += offset;
	}

	app.endUndoGroup();
}

function SetOutPointToCurrentTime() {
	var layers = getActiveLayers();
	if (layers.length == 0) {
		alert("レイヤーを選択して下さい。");
		return false;
	}

	var comp = app.project.activeItem;

	// 最後のOut点を取得する
	var LastOutPoint = null;
	for (var i = 0; i < layers.length; ++i) {
		var layer = layers[i];
		LastOutPoint = LastOutPoint == null ? layer.outPoint : Math.max(LastOutPoint, layer.outPoint);
	}
	var offset = comp.time - LastOutPoint;

	// アンドゥグループを開始
	app.beginUndoGroup("Set Out Point To Current Time");

	// レイヤーごとに処理を実行する
	for (var i = 0; i < layers.length; ++i) {
		var layer = layers[i];
		layer.startTime += offset;
	}

	app.endUndoGroup();
}

function SetInPoint() {
	var layers = getActiveLayers();
	if (layers.length == 0) {
		alert("レイヤーを選択して下さい。");
		return false;
	}

	var comp = app.project.activeItem;

	// アンドゥグループを開始
	app.beginUndoGroup("Set In Point");

	// レイヤーごとに処理を実行する
	for (var i = 0; i < layers.length; ++i) {
		var layer = layers[i];
		layer.startTime = SetInPointFrame * comp.frameDuration;
	}

	app.endUndoGroup();
}
