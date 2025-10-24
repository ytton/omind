import { Dom, SVG } from "@svgdotjs/svg.js";
import { select } from "d3-selection";
import { zoom, zoomIdentity } from "d3-zoom";
import { nanoid } from "nanoid";
import type { Circle, G, Path, Rect, Svg } from "@svgdotjs/svg.js";

type Options = {
  onZoom: (e: any) => void;
  fileData: {
    style: any;
    nodes: Array<Node>;
  };
};
type ImageInfo = {
  src: string;
  position: "top" | "left" | "right" | "bottom";
  width: number;
  height: number;
};
type DefaultStyle = {
  paddingX: number;
  paddingY: number;
  fontSize: number;
  fontWeight: number;
  gapX: number;
  gapY: number;
};
type StyleInfo = {
  type: "root" | "sub" | "normal";
  status: "must" | "important" | "common";
  shape: {
    type: string;
    fill: string;
    border?: string;
    radius?: string;
  };
  text: {
    font?: string;
    size?: string;
    color?: string;
    align: "left" | "center" | "right";
    bold: boolean;
    italic: boolean;
    lineThrough: boolean;
    underline: boolean;
  };
};
type Node = {
  id: string;
  _g?: G;
  _node?: G;
  _textNode?: G;
  _line?: Path;
  _trigger?: G;
  x: number;
  y: number;
  gX: number;
  gY: number;
  text: string;
  parent?: Node;
  width: string;
  height?: number;
  todo?: Array<string>;
  note?: string;
  imageInfo?: ImageInfo;
  marker?: Array<string>;
  codeBlock?: string;
  expand: boolean;
  styleInfo: StyleInfo;
  children: Array<Node>;
};
type Point = {
  x: number;
  y: number;
};
export class OMind {
  container: HTMLElement;
  svg!: Svg;
  g!: G;
  isSpacePressed = false;
  focusedNodeId: string | null = null;
  focusedNode: null | Node = null;
  isEditing = false;
  style: Record<string, DefaultStyle> = {
    root: {
      paddingX: 30,
      paddingY: 30,
      fontSize: 18,
      fontWeight: 500,
      gapX: 50,
      gapY: 0,
    },
    sub: {
      paddingX: 20,
      paddingY: 20,
      fontSize: 16,
      fontWeight: 400,
      gapX: 30,
      gapY: 20,
    },
    normal: {
      paddingX: 10,
      paddingY: 10,
      fontSize: 14,
      fontWeight: 400,
      gapX: 30,
      gapY: 10,
    },
  };
  options?: Options;
  nodes: Array<Node> = [];
  zoomInfo: any;
  inputDiv?: HTMLDivElement;
  constructor(container: HTMLElement | string, options?: Options) {
    const target =
      typeof container === "string"
        ? document.querySelector(container)
        : container;
    if (target === null) throw new Error("bad container selector");
    this.container = target as HTMLElement;
    this.options = options;
    document.addEventListener("click", (e) => {
      // this.focusedNode = null;
      // this.focusedNodeId = null;
    });
    this.render(true);
  }
  private handleKeyDown = (e: KeyboardEvent) => {
    if (this.focusedNode && !this.isEditing && this.isEffectiveInput(e)) {
      this.editNode(this.focusedNode, "");
      return;
    }
    if (e.code === "Space") {
      this.isSpacePressed = true;
      !this.isEditing && (this.container.style.cursor = "grab");
    }
    if (e.code === "Backspace" && this.focusedNode) {
      if (this.isEditing) return;
      this.removeNode(this.focusedNode);
    }
    if (e.code === "ArrowLeft" && this.focusedNode && this.focusedNode.parent) {
      if (this.isEditing) return;
      this.focusedNodeId = this.focusedNode.parent.id;
      this.focusedNode = this.focusedNode.parent;
      this.render();
    }
    if (
      e.code === "ArrowRight" &&
      this.focusedNode &&
      this.focusedNode.children[0]
    ) {
      if (this.isEditing) return;
      this.focusedNodeId = this.focusedNode.children[0].id;
      this.focusedNode = this.focusedNode.children[0];
      this.render();
    }
    if (e.code === "ArrowUp" && this.focusedNode && this.focusedNode.parent) {
      if (this.isEditing) return;
      const node = this.getNearestNode(this.focusedNode, "prev");
      if (node) {
        this.focusedNodeId = node.id;
        this.focusedNode = node;
        this.render();
      }
    }
    if (e.code === "ArrowDown" && this.focusedNode && this.focusedNode.parent) {
      if (this.isEditing) return;
      const node = this.getNearestNode(this.focusedNode, "next");
      if (node) {
        this.focusedNodeId = node.id;
        this.focusedNode = node;
        this.render();
      }
    }
  };
  private handleKeyUp = (e: KeyboardEvent) => {
    if (e.code === "Space") {
      this.isSpacePressed = false;
      this.container.style.cursor = "default";
    }
    if (e.code === "Tab" && this.focusedNode) {
      if (this.isEditing) return;
      this.insertNode({
        node: this.newNode(this.focusedNode),
        refNode: this.focusedNode,
        type: "children",
        position: "after",
      });
    }
    if (e.code === "Enter" && this.focusedNode) {
      if (this.isEditing) {
        // 结束编辑
        return;
      }
      if (!this.focusedNode.parent) return;
      this.insertNode({
        node: this.newNode(this.focusedNode.parent),
        refNode: this.focusedNode,
        type: "sibling",
        position: "after",
      });
    }
  };

  isEffectiveInput(event: KeyboardEvent) {
    // 1. 排除单独的修饰键
    if (
      event.key === "Control" ||
      event.key === "Shift" ||
      event.key === "Alt" ||
      event.key === "Meta" || // Command键
      event.key === "CapsLock" ||
      event.key === "NumLock"
    ) {
      return false;
    }

    // 2. 排除功能键 (F1-F12)
    if (event.key.match(/^F\d+$/)) {
      return false;
    }

    // 3. 排除导航键
    if (
      event.key === "ArrowUp" ||
      event.key === "ArrowDown" ||
      event.key === "ArrowLeft" ||
      event.key === "ArrowRight" ||
      event.key === "PageUp" ||
      event.key === "PageDown" ||
      event.key === "Home" ||
      event.key === "End"
    ) {
      return false;
    }

    // 4. 排除不修改内容的组合键
    if (
      (event.ctrlKey || event.metaKey) &&
      (event.key === "c" || // 复制
        event.key === "a" || // 全选
        event.key === "Home" ||
        event.key === "End" ||
        event.key === "ArrowUp" ||
        event.key === "ArrowDown" ||
        event.key === "ArrowLeft" ||
        event.key === "ArrowRight")
    ) {
      return false;
    }

    // 5. 特殊处理Tab键 (通常用于焦点切换)
    if (event.key === "Tab") {
      return false;
    }

    // 6. 特殊处理Escape键
    if (event.key === "Escape") {
      return false;
    }

    // 其余情况视为有效输入
    return true;
  }

  getNearestNode(node: Node, type: "prev" | "next"): Node | undefined {
    // 第一步：计算节点的深度
    let depth = 0;
    let current = node;
    while (current.parent) {
      depth++;
      current = current.parent;
    }

    // 第二步：获取根节点
    let root = node;
    while (root.parent) {
      root = root.parent;
    }

    // 第三步：按层级遍历树，收集每一层的节点
    const levels: Array<Array<Node>> = [];
    const queue: Array<Node> = [root];
    let currentLevel: Array<Node> = [root];
    let nextLevel: Array<Node> = [];

    while (queue.length > 0) {
      const currentNode = queue.shift()!;
      nextLevel.push(...currentNode.children);
      if (queue.length === 0) {
        levels.push(currentLevel);
        currentLevel = nextLevel;
        nextLevel = [];
        queue.push(...currentLevel);
      }
    }

    // 第四步：如果深度超出范围，返回 undefined
    if (depth >= levels.length) {
      return undefined;
    }

    // 第五步：构建目标深度的同层级元素列表（包括 undefined）
    const parentLevel = depth > 0 ? levels[depth - 1] : [];
    const levelWithGaps: Array<Node | undefined> = [];

    // 按父节点顺序构建列表
    for (const parent of parentLevel) {
      if (parent.children.length > 0) {
        // 父节点有子节点，按顺序加入列表
        levelWithGaps.push(...parent.children);
      } else {
        // 父节点没有子节点，插入一个 undefined
        levelWithGaps.push(undefined);
      }
    }

    // 第六步：找到当前节点在带空隙列表中的位置
    const index = levelWithGaps.indexOf(node);
    if (index === -1) {
      return undefined; // 异常情况，节点不在列表中
    }
    // 第七步：返回紧邻的元素（可能是 undefined）
    const resIndex = type === "prev" ? index - 1 : index + 1;
    return levelWithGaps[resIndex];
  }
  newNode(parent: Node): Node {
    const styleInfo = this.getStyleByParent(parent);
    return {
      id: nanoid(),
      text: "节点",
      parent: undefined,
      width: "auto",
      height: 0,
      x: 0,
      y: 0,
      gX: 0,
      gY: 0,
      todo: [],
      note: undefined,
      imageInfo: undefined,
      marker: undefined,
      codeBlock: undefined,
      expand: true,
      styleInfo,
      children: [],
    };
  }
  getSubType(type: "root" | "sub" | "normal") {
    if (type === "root") return "sub";
    return "normal";
  }
  getStyleByParent(parent: Node): StyleInfo {
    const parentType = parent.styleInfo.type;
    const parentColor = parent.styleInfo.shape.fill;
    return {
      type: this.getSubType(parentType),
      status: "common",
      shape: {
        type: "rect",
        fill: parentColor,
        border: undefined,
      },
      text: {
        font: "inherit",
        size: "inherit",
        color: "#fff",
        align: "left",
        bold: true,
        italic: false,
        lineThrough: false,
        underline: false,
      },
    };
  }
  initZoom(onZoom?: (event: any) => void) {
    window.removeEventListener("keydown", this.handleKeyDown);
    window.removeEventListener("keyup", this.handleKeyUp);
    window.addEventListener("keydown", this.handleKeyDown);
    window.addEventListener("keyup", this.handleKeyUp);

    const svg = select<SVGSVGElement, unknown>(this.svg.node);
    const g = select(this.g.node);
    const matrix = this.g.matrixify();
    const initialTransform =
      this.zoomInfo ||
      zoomIdentity.translate(matrix.e, matrix.f).scale(matrix.a);
    const zoomBehavior = this.getZoomListener().on("zoom", (event) => {
      // 保存这个值，当刷新时，直接用这里的值作为初始化
      g.attr("transform", event.transform);
      this.zoomInfo = event.transform;
      if (this.isEditing && this.focusedNode) {
        this.calcInputDivPosition(this.focusedNode);
      }
      onZoom && onZoom(event);
    });
    svg.call(zoomBehavior).call(zoomBehavior.transform, initialTransform);
  }
  getZoomListener() {
    return zoom<SVGSVGElement, unknown>()
      .scaleExtent([0.1, 5])
      .filter((event) => {
        return (
          ((event.ctrlKey || event.metaKey) &&
            event.type === "wheel" &&
            !this.isEditing) ||
          (event.type !== "wheel" && this.isSpacePressed && !this.isEditing)
        );
      });
  }
  initData(fileData: any) {
    const nodes = (fileData.nodes || []) as Array<Node>;
    this.nodes = nodes;
    if (!nodes.length) return;
    this.renderNodes(nodes);
    this.renderLines(nodes);
  }
  render(init: boolean = false) {
    this.container.innerHTML = "";
    this.svg = SVG().addTo(this.container).size("100%", "100%");
    this.isEditing = false;
    if (!this.inputDiv) {
      const inputDiv = document.createElement("div");
      inputDiv.className = "input-div";
      inputDiv.style.position = "absolute";
      this.inputDiv = inputDiv;
    }
    this.container.append(this.inputDiv);
    this.g = this.svg.group();
    const { onZoom = () => {}, fileData } = this.options || {};
    const nodes = !init ? this.nodes : fileData?.nodes || [];
    if (!nodes.length) return;
    this.initData({
      style: fileData?.style ?? {},
      nodes,
    });

    const root = this.nodes[0];
    const rootM = root._g!.matrix();
    if (init) {
      this.g.translate(
        (this.container.clientWidth - Number(this.g.width())) / 2,
        (this.container.clientHeight - Number(this.g.height())) / 2 - rootM.f,
      );
    }

    this.initZoom(onZoom);

    this.container.onclick = () => {
      if (!this.focusedNodeId) return;
      this.focusedNodeId = null;
      this.focusedNode = null;
      this.render();
    };
  }
  drawNode(nodeInfo: Node, parent?: Node): Node {
    const node = SVG().group();
    const defaultStyle = this.style[nodeInfo.styleInfo.type];

    const tempDiv = document.createElement("div");
    tempDiv.style.position = "absolute";
    tempDiv.style.visibility = "hidden";
    tempDiv.style.whiteSpace = "pre"; // 保证文本宽度准确，非自动换行
    tempDiv.innerHTML = nodeInfo.text;
    const styleStr = this.setNodeStyle(
      { ...nodeInfo.styleInfo, defaultStyle },
      tempDiv,
    );
    document.body.appendChild(tempDiv);

    // 2. 获取尺寸
    const rectInfo = tempDiv.getBoundingClientRect();
    const width = rectInfo.width + 6;
    const height = rectInfo.height + 6;

    // 3. 用完记得移除
    document.body.removeChild(tempDiv);

    // 4. 创建 SVG foreignObject，并设置宽高
    const textNode = SVG().foreignObject(width, height);
    const { textEl, inner } = this.drawNodeTextDiv({
      target: document.createElement("div"),
      width,
      height,
      text: nodeInfo.text,
      innerStyle: styleStr,
    });
    inner.style.userSelect = "none";
    textEl.setAttribute("xmlns", "http://www.w3.org/1999/xhtml");
    textNode.add(new Dom(textEl));

    const isFocused = this.focusedNodeId === nodeInfo.id;
    const nodeGroup = node.group();
    nodeInfo._textNode = nodeGroup;
    textNode.addTo(nodeGroup);
    // const border = nodeGroup
    //   .rect(width + 4, height + 4)
    //   .fill("transparent")
    //   .radius(2)
    //   .front()
    //   .stroke({
    //     color: isFocused ? "#37BFFF" : "transparent",
    //     width: 2,
    //   })
    //   .translate(-2, -2);
    let trigger;
    if (nodeInfo.children.length && parent) {
      trigger = this.drawNodeOpenTrigger(
        nodeGroup,
        defaultStyle.gapX,
        nodeInfo.expand,
        isFocused,
      );
      trigger.click(() => {
        nodeInfo.expand = !nodeInfo.expand;
      });
    }
    nodeGroup
      .mouseenter(() => {
        textEl.style.border = `2px solid ${isFocused ? "#37BFFF" : "#9ADFFF"}`;
        // border.stroke({
        //   color: isFocused ? "#37BFFF" : "#9ADFFF",
        //   width: 2,
        // });
      })
      .mouseleave(() => {
        textEl.style.border = `2px solid ${isFocused ? "#37BFFF" : "transparent"}`;
        // border.stroke({
        //   color: isFocused ? "#37BFFF" : "transparent",
        //   width: 2,
        // });
      })
      .contextmenu((e) => {
        e.preventDefault();
      })
      .click((e) => {
        e.stopPropagation();
        this.focusedNodeId = nodeInfo.id;
        this.focusedNode = nodeInfo;
        this.render();
      })
      .dblclick((e) => {
        e.stopPropagation();
        this.focusedNodeId = nodeInfo.id;
        this.focusedNode = nodeInfo;
        this.render();
        this.editNode(nodeInfo, nodeInfo.text, true);
      });

    // text.center(width / 2, height / 2);

    if (parent) {
      node.addTo(parent._g!);
    }
    nodeInfo._g = node.group();
    nodeInfo._node = node;
    nodeInfo._trigger = trigger;
    nodeInfo.width = width as unknown as string;
    nodeInfo.height = height;
    nodeInfo.parent = parent;
    nodeInfo.x = 0;
    nodeInfo.y = defaultStyle.gapY;
    nodeInfo.gX = width + defaultStyle.gapX;
    nodeInfo.gY = 0;
    return nodeInfo;
  }
  drawNodeTextDiv({
    target,
    width,
    height,
    text,
    innerStyle,
  }: {
    target?: HTMLDivElement;
    width: number;
    height: number;
    text: string;
    innerStyle: string;
  }) {
    const textEl = target || document.createElement("div");
    textEl.style.width = `${width}px`;
    textEl.style.height = `${height}px`;
    textEl.style.padding = `1px`;
    textEl.style.borderRadius = `2px`;
    textEl.style.border = `2px solid transparent`;
    const inner = document.createElement("div");
    inner.setAttribute("style", innerStyle);
    inner.innerHTML = text;

    textEl.append(inner);
    return { textEl, inner };
  }
  getCenter([x, y]: Array<number>) {
    return [x / 2, y / 2] as const;
  }
  drawNodeOpenTrigger(node: G, gap: number, open: boolean, focused: boolean) {
    const qGap = gap / 3;
    const trigger = SVG().group();
    trigger.circle(12).fill("#fff").stroke({
      color: "red",
      width: 1,
    });
    trigger.path("M 2 6 L10 6").stroke({
      width: 1,
      color: "red",
    });
    const verticalLine = trigger.path("M 6 2 L6 10").stroke({
      width: 1,
      color: "red",
    });
    trigger.translate(
      Number(node.width()) + qGap - 8,
      Number(node.height()) / 2 - 8,
    );
    if (open) {
      verticalLine.hide();
    }
    node.mouseenter(() => {
      trigger.opacity(100);
    });
    node.mouseleave(() => {
      if (focused) return;
      trigger.opacity(0);
    });
    trigger.addTo(node);
    if (!focused) {
      trigger.opacity(0);
    }
    return trigger;
  }
  drawNodeLine(from: Point, to: Point, toNode: Node, style = "3") {
    const line = SVG()
      .path(this.getLinePathByStyle(from, to, style))
      .fill("none")
      .stroke({
        color: toNode.styleInfo.shape.fill,
        width: 2,
      });
    toNode._line = line;
    line.addTo(this.g);
    line.back();
  }
  getLinePathByStyle(from: Point, to: Point, style: string = "1") {
    const gap = Math.abs(Math.abs(to.x) - Math.abs(from.x));
    const fX = from.x;
    const fY = from.y;
    const tX = to.x;
    const tY = to.y;
    const halfGap = gap / 2;
    const qGap = gap / 3;
    const isTop = tY < fY;
    const isEqualY = tY === fY;

    if (isEqualY) return `M${fX} ${fY} ${tX} ${tY}`;
    // 1的风格为  ˍ|¯
    if (style === "1")
      return `M${fX} ${fY} L ${fX + halfGap} ${fY} L ${fX + halfGap} ${tY} L ${tX} ${tY}`;
    // 2的风格为 ʃ -
    if (style === "2")
      return `M${fX} ${fY} L ${fX + qGap} ${fY} Q ${fX + halfGap} ${fY} ${fX + halfGap} ${isTop ? fY - qGap : fY + qGap} L ${fX + halfGap} ${isTop ? tY + qGap : tY - qGap} Q ${fX + halfGap} ${tY} ${fX + halfGap + qGap} ${tY} L ${tX} ${tY}`;
    // 3的风格 -|弯弯
    if (style === "3")
      return `M${fX} ${fY} L ${fX + qGap} ${fY}  L ${fX + qGap} ${isTop ? tY + qGap : tY - qGap} Q ${fX + qGap} ${tY} ${fX + qGap + qGap} ${tY} L ${tX} ${tY}`;
    // 4的风格 短横大弯
    return `M${fX} ${fY} L ${fX + qGap} ${fY} Q ${fX + qGap} ${tY} ${tX} ${tY}`;
  }
  renderNodes(nodes: Array<Node>, parent?: Node) {
    for (let i = 0; i < nodes.length; i++) {
      const item = nodes[i];
      const prev = nodes[i - 1];
      const node = this.drawNode(item, parent);
      node.x = 0 + (parent?.x || 0) + (parent?.gX || 0);
      node.expand && this.renderNodes(node.children, node);
      const gX = node.gX || 0;
      const gY = this.getGY(node);
      // TODO: 这个计算有问题，再反复看看
      const nodeY = prev
        ? (Number(prev.height) || 0) +
          (prev.y || 0) +
          // node.y +

          Number(prev._g?.height()) +
          this.getGY(prev) +
          // -(prev.height || 0) +

          Number(node._node!.height()) +
          this.getGY(node)
        : // -(node.height || 0)
          0;
      node._node!.translate(0, nodeY);
      node._g!.translate(gX, gY);
      node.gX = node.gX + node.x;
      node.y = nodeY;
      node.gY = gY;
      if (!parent) {
        node._node!.addTo(this.g);
      }
      nodes[i] = node;
    }
  }
  renderLines(nodes: Array<Node>, parent?: Node) {
    for (const node of nodes) {
      if (parent) {
        const from: Point = {
          x: Number(parent.width || 0) + parent.x - 3,
          y: (parent.height || 0) / 2 + parent.y,
        };
        node.gY = parent.gY + node.gY + node.y;
        node.y = parent.gY + node.y;
        const to: Point = {
          x: node.x + 3,
          y: node.y + (node.height || 0) / 2,
        };
        this.drawNodeLine(from, to, node);
      }
      node.expand && this.renderLines(node.children, node);
    }
  }
  getGY(item: Node) {
    if (!item.expand) return 0;
    const lastChild = item.children.at(-1);

    return lastChild
      ? (((lastChild.y || 0) + (lastChild.height || 0) - (item.height || 0)) /
          2) *
          -1
      : 0;
  }
  getLastGY(item: Node) {
    if (!item.expand) return 0;
    let lastChild = item.children.at(-1);
    let y = 0;
    while (lastChild) {
      y += lastChild.y;
      if (!lastChild.children.at(-1)) break;
      lastChild = lastChild.children.at(-1);
    }
    return y
      ? (((y || 0) + (lastChild?.height || 0) - (item.height || 0)) / 2) * -1
      : 0;
  }
  getDeepLastChild(node: Node | undefined): Node | undefined {
    if (!node) return undefined;
    const child = node.children.at(-1);
    if (child?.children.length) {
      return this.getDeepLastChild(child);
    }
    return child;
  }
  removeNode(node: Node, immediatelyRender = true) {
    if (!node.parent) return;
    const index = node.parent.children.findIndex((x) => x.id === node.id);
    node.parent.children.splice(index, 1);
    if (node.parent.children[index - 1]) {
      this.focusedNode = node.parent.children[index - 1];
      this.focusedNodeId = node.parent.children[index - 1].id;
    } else if (node.parent.children[index]) {
      this.focusedNode = node.parent.children[index];
      this.focusedNodeId = node.parent.children[index].id;
    } else {
      this.focusedNode = node.parent;
      this.focusedNodeId = node.parent.id;
    }
    immediatelyRender && this.render();
  }
  destroy() {
    window.removeEventListener("keydown", this.handleKeyDown);
    window.removeEventListener("keyup", this.handleKeyUp);
  }
  insertNode({
    node,
    refNode,
    position,
    type,
  }: {
    node: Node;
    refNode: Node;
    position: "before" | "after";
    type: "sibling" | "children";
  }) {
    this.removeNode(node, false);
    this.focusedNode = node;
    this.focusedNodeId = node.id;
    if (type === "children" && position === "after") {
      refNode.children.push(node);
      node.parent = refNode;
      return this.render();
    }
    if (type === "children" && position === "before") {
      refNode.children.unshift(node);
      node.parent = refNode;
      return this.render();
    }

    if (!refNode.parent) return;
    const index = refNode.parent.children.findIndex((x) => x.id === refNode.id);
    if (type === "sibling" && position === "after") {
      refNode.parent.children.splice(index + 1, 0, node);
      node.parent = refNode.parent;
      return this.render();
    }
    if (type === "children" && position === "before") {
      refNode.parent.children.splice(index, 0, node);
      node.parent = refNode.parent;
      return this.render();
    }
  }
  calcInputDivPosition(node: Node) {
    if (!this.inputDiv) return;
    const { x, y, k } = this.zoomInfo;
    this.inputDiv.style.left = `${node.x * k + x}px`;
    this.inputDiv.style.top = `${node.y * k + y}px`;
    this.inputDiv.style.transform = `scale(${k})`;
    this.inputDiv.style.transformOrigin = "left top";
  }
  editNode(node: Node, text?: string, selectAll = false) {
    if (!this.inputDiv) return;
    this.isEditing = true;
    const defaultStyle = this.style[node.styleInfo.type];
    const innerStyle = this.setNodeStyle({ ...node.styleInfo, defaultStyle });
    const { textEl, inner } = this.drawNodeTextDiv({
      target: this.inputDiv,
      width: Number(node.width),
      height: Number(node.height),
      innerStyle,
      text: text || "",
    });
    inner.addEventListener("click", (e) => {
      e.stopPropagation();
    });
    inner.addEventListener("blur", () => {
      node.text = inner.innerHTML;
      if (this.inputDiv) {
        this.inputDiv.style.display = "none";
      }
      this.isEditing = false;
      this.render();
    });
    inner.setAttribute("contentEditable", "true");
    inner.style.outline = "none";
    textEl.style.border = `2px solid #37BFFF`;
    textEl.style.width = "auto";
    textEl.style.height = "auto";
    this.focusedNode?._textNode?.opacity(0);
    this.calcInputDivPosition(node);
    this.inputDiv.style.display = "block";
    this.inputDiv.innerHTML = "";
    this.inputDiv.append(inner);
    if (text) {
      inner.innerHTML = text;
      inner.focus();
    } else {
      inner.focus();
    }
    if (selectAll) {
      const range = document.createRange();
      range.selectNodeContents(inner);
      const selection = window.getSelection();
      if (!selection) return;
      selection.removeAllRanges();
      selection.addRange(range);
    }
  }
  setNodeStyle(
    style: StyleInfo & { defaultStyle?: DefaultStyle },
    el?: HTMLElement,
  ): string {
    const textStyle = style.text;
    const shapeStyle = style.shape;
    const defaultStyle = style.defaultStyle || { paddingY: 0, paddingX: 0 };
    const {
      font,
      size,
      color,
      italic,
      bold,
      underline,
      lineThrough,
      align = "left",
    } = textStyle;
    const { fill, border, radius } = shapeStyle;

    // 构建所有样式的对象
    const styles: Record<string, string> = {};
    styles["padding"] = `${defaultStyle.paddingY}px ${defaultStyle.paddingX}px`;
    styles["font-family"] = font || "";
    styles["font-size"] = size
      ? typeof size === "number"
        ? `${size}px`
        : size
      : "";
    styles["color"] = color || "inherit";
    styles["text-align"] = align;
    styles["font-style"] = italic ? "italic" : "normal";
    styles["font-weight"] = bold ? "bold" : "normal";
    const decorations: Array<string> = [];
    if (underline) decorations.push("underline");
    if (lineThrough) decorations.push("line-through");
    styles["text-decoration"] = decorations.join(" ") || "none";

    if (fill) styles["background-color"] = fill;
    if (border) styles["border"] = border;
    styles["border-radius"] = radius || "5px";

    // 构造style字符串
    let styleString = "";
    for (const key in styles) {
      const value = styles[key];
      // eslint-disable-next-line @typescript-eslint/no-unnecessary-condition
      if (value !== "" && value !== undefined && value !== null) {
        styleString += `${key}:${value};`;
        // 只在有el时赋值
        if (el) {
          el.style.setProperty(key, value);
        }
      }
    }

    return styleString;
  }
}
