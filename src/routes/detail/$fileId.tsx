import { createFileRoute } from "@tanstack/react-router";
import {
  Download,
  House,
  Loader,
  PanelRightOpen,
  SquareArrowOutUpRight,
} from "lucide-react";
import { useEffect, useMemo, useRef, useState } from "react";
import { LoadLocalFile } from "wailsjs/go/main/App";
import { nanoid } from "nanoid";
import { SVG } from "@svgdotjs/svg.js";
import SimpleBar from "simplebar-react";
import {
  WindowMaximise,
  WindowSetMaxSize,
  WindowSetMinSize,
} from "wailsjs/runtime/runtime";
import { select } from "d3-selection";
import { zoom, zoomIdentity, zoomTransform } from "d3-zoom";
import { WindowHeader } from "@/components/base/window/header";
import { Button } from "@/components/ui/button";
import { OMind } from "@/lib/mind";

export const Route = createFileRoute("/detail/$fileId")({
  component: RouteComponent,
});

function RouteComponent() {
  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<string>();
  const { fileId } = Route.useParams();
  const [fileInfo, setFileInfo] = useState<any>({});
  const [root, setRoot] = useState<any>({});
  const [curScale, setCurScale] = useState(1);
  const om = useRef<OMind>(null);
  const initDetail = async () => {
    // WindowSetMaxSize(window.screen.availWidth, window.screen.availHeight);
    // WindowMaximise();
    if (fileId === "create") {
      return handleCreate();
    }
    try {
      setLoading(true);
      const res = await LoadLocalFile(fileId);
      setFileInfo(res);
      setRoot(res.nodes[0] || {});
      console.log("fileInfo", res);
    } catch (err) {
      console.log("error", err);
      setError(err as string);
    } finally {
      setLoading(false);
    }
  };
  const node = (text, type, color, c?) => {
    return {
      id: nanoid(),
      text: text,
      parent: null,
      width: "auto",
      todo: null,
      note: null,
      imageInfo: null,
      marker: null,
      codeBlock: null,
      expand: true,
      styleInfo: {
        type: type,
        status: "normal",
        shape: {
          type: "rect",
          fill: color,
          border: null,
        },
        text: {
          font: "inherit",
          size: "inherit",
          color: "#fff",
          align: "left",
          bold: true,
          italy: false,
          strikeThrough: false,
          underline: false,
        },
      },
      children: c || [],
    };
  };
  const handleCreate = () => {
    setFileInfo({
      style: {
        background: "white",
        font: "default",
        lineSize: "medium",
        colorful: false,
        colors: [""],
      },
      nodes: [
        node("节点2-1", "root", "blue", [
          node("节点0", "sub", "#8CB5FF", [
            node("节点0-1", "normal", "#b8cbee", [
              node("节点0-1-1", "normal", "#b8cbee"),
            ]),
            node("节点1-1", "normal", "#b8cbee", [
              node("节点1-1-1", "normal", "#b8cbee"),
              node("节点1-1-1", "normal", "#b8cbee"),
            ]),
          ]),
          node("节点1", "sub", "#8CB5FF", [
            node("节点2-1", "normal", "#b8cbee"),
            node("节点2-2", "normal", "#b8cbee"),
            node("节点2-2", "normal", "#b8cbee"),
            node("节点2-2", "normal", "#b8cbee"),
          ]),
          node("节点2", "sub", "#8CB5FF", [
            node("节点2-1", "normal", "#b8cbee"),
            node("节点2-2", "normal", "#b8cbee"),
            node("节点2-3", "normal", "#b8cbee"),
          ]),
          node("节点3", "sub", "#8CB5FF", [
            node("节点3-1", "normal", "#b8cbee"),
            node("节点3-2", "normal", "#b8cbee"),
            node("节点3-3", "normal", "#b8cbee"),
          ]),
        ]),
      ],
      // nodes: [
      //   {
      //     id: Date.now().toString(),
      //     text: "节点内容",
      //     parent: null,
      //     width: "auto",
      //     todo: null,
      //     note: null,
      //     imageInfo: null,
      //     marker: null,
      //     codeBlock: null,
      //     expand: true,
      //     styleInfo: {
      //       type: "root",
      //       status: "normal",
      //       shape: {
      //         type: "rect",
      //         fill: "red",
      //         border: null,
      //       },
      //       text: {
      //         font: "inherit",
      //         size: "inherit",
      //         color: "#fff",
      //         align: "left",
      //         bold: true,
      //         italy: false,
      //         strikeThrough: false,
      //         underline: false,
      //       },
      //     },
      //     children: [
      //       {
      //         id: Date.now().toString(),
      //         text: "节点内容1",
      //         parent: null,
      //         width: "auto",
      //         todo: null,
      //         note: null,
      //         imageInfo: null,
      //         marker: null,
      //         codeBlock: null,
      //         expand: true,
      //         styleInfo: {
      //           type: "sub",
      //           status: "normal",
      //           shape: {
      //             type: "rect",
      //             fill: "green",
      //             border: null,
      //           },
      //           text: {
      //             font: "inherit",
      //             size: "inherit",
      //             color: "#fff",
      //             align: "left",
      //             bold: true,
      //             italy: false,
      //             strikeThrough: false,
      //             underline: false,
      //           },
      //         },
      //         children: [
      //           {
      //             id: Date.now().toString(),
      //             text: "节点内容2",
      //             parent: null,
      //             width: "auto",
      //             todo: null,
      //             note: null,
      //             imageInfo: null,
      //             marker: null,
      //             codeBlock: null,
      //             expand: true,
      //             styleInfo: {
      //               type: "normal",
      //               status: "normal",
      //               shape: {
      //                 type: "rect",
      //                 fill: "red",
      //                 border: null,
      //               },
      //               text: {
      //                 font: "inherit",
      //                 size: "inherit",
      //                 color: "#fff",
      //                 align: "left",
      //                 bold: true,
      //                 italy: false,
      //                 strikeThrough: false,
      //                 underline: false,
      //               },
      //             },
      //             children: [
      //               {
      //                 id: Date.now().toString(),
      //                 text: "节点内容2",
      //                 parent: null,
      //                 width: "auto",
      //                 todo: null,
      //                 note: null,
      //                 imageInfo: null,
      //                 marker: null,
      //                 codeBlock: null,
      //                 expand: true,
      //                 styleInfo: {
      //                   type: "normal",
      //                   status: "normal",
      //                   shape: {
      //                     type: "rect",
      //                     fill: "red",
      //                     border: null,
      //                   },
      //                   text: {
      //                     font: "inherit",
      //                     size: "inherit",
      //                     color: "#fff",
      //                     align: "left",
      //                     bold: true,
      //                     italy: false,
      //                     strikeThrough: false,
      //                     underline: false,
      //                   },
      //                 },
      //                 children: [],
      //               },
      //               {
      //                 id: Date.now().toString(),
      //                 text: "节点内容2",
      //                 parent: null,
      //                 width: "auto",
      //                 todo: null,
      //                 note: null,
      //                 imageInfo: null,
      //                 marker: null,
      //                 codeBlock: null,
      //                 expand: true,
      //                 styleInfo: {
      //                   type: "normal",
      //                   status: "normal",
      //                   shape: {
      //                     type: "rect",
      //                     fill: "red",
      //                     border: null,
      //                   },
      //                   text: {
      //                     font: "inherit",
      //                     size: "inherit",
      //                     color: "#fff",
      //                     align: "left",
      //                     bold: true,
      //                     italy: false,
      //                     strikeThrough: false,
      //                     underline: false,
      //                   },
      //                 },
      //                 children: [],
      //               },
      //               {
      //                 id: Date.now().toString(),
      //                 text: "节点内容2",
      //                 parent: null,
      //                 width: "auto",
      //                 todo: null,
      //                 note: null,
      //                 imageInfo: null,
      //                 marker: null,
      //                 codeBlock: null,
      //                 expand: true,
      //                 styleInfo: {
      //                   type: "normal",
      //                   status: "normal",
      //                   shape: {
      //                     type: "rect",
      //                     fill: "red",
      //                     border: null,
      //                   },
      //                   text: {
      //                     font: "inherit",
      //                     size: "inherit",
      //                     color: "#fff",
      //                     align: "left",
      //                     bold: true,
      //                     italy: false,
      //                     strikeThrough: false,
      //                     underline: false,
      //                   },
      //                 },
      //                 children: [],
      //               },
      //               {
      //                 id: Date.now().toString(),
      //                 text: "节点内容2",
      //                 parent: null,
      //                 width: "auto",
      //                 todo: null,
      //                 note: null,
      //                 imageInfo: null,
      //                 marker: null,
      //                 codeBlock: null,
      //                 expand: true,
      //                 styleInfo: {
      //                   type: "normal",
      //                   status: "normal",
      //                   shape: {
      //                     type: "rect",
      //                     fill: "red",
      //                     border: null,
      //                   },
      //                   text: {
      //                     font: "inherit",
      //                     size: "inherit",
      //                     color: "#fff",
      //                     align: "left",
      //                     bold: true,
      //                     italy: false,
      //                     strikeThrough: false,
      //                     underline: false,
      //                   },
      //                 },
      //                 children: [],
      //               },
      //             ],
      //           },
      //           {
      //             id: Date.now().toString(),
      //             text: "节点内容3",
      //             parent: null,
      //             width: "auto",
      //             todo: null,
      //             note: null,
      //             imageInfo: null,
      //             marker: null,
      //             codeBlock: null,
      //             expand: true,
      //             styleInfo: {
      //               type: "normal",
      //               status: "normal",
      //               shape: {
      //                 type: "rect",
      //                 fill: "red",
      //                 border: null,
      //               },
      //               text: {
      //                 font: "inherit",
      //                 size: "inherit",
      //                 color: "#fff",
      //                 align: "left",
      //                 bold: true,
      //                 italy: false,
      //                 strikeThrough: false,
      //                 underline: false,
      //               },
      //             },
      //             children: [
      //               {
      //                 id: Date.now().toString(),
      //                 text: "节点内容2",
      //                 parent: null,
      //                 width: "auto",
      //                 todo: null,
      //                 note: null,
      //                 imageInfo: null,
      //                 marker: null,
      //                 codeBlock: null,
      //                 expand: true,
      //                 styleInfo: {
      //                   type: "normal",
      //                   status: "normal",
      //                   shape: {
      //                     type: "rect",
      //                     fill: "red",
      //                     border: null,
      //                   },
      //                   text: {
      //                     font: "inherit",
      //                     size: "inherit",
      //                     color: "#fff",
      //                     align: "left",
      //                     bold: true,
      //                     italy: false,
      //                     strikeThrough: false,
      //                     underline: false,
      //                   },
      //                 },
      //                 children: [],
      //               },
      //             ],
      //           },
      //         ],
      //       },
      //       {
      //         id: Date.now().toString(),
      //         text: "节点内容2",
      //         parent: null,
      //         width: "auto",
      //         todo: null,
      //         note: null,
      //         imageInfo: null,
      //         marker: null,
      //         codeBlock: null,
      //         expand: true,
      //         styleInfo: {
      //           type: "sub",
      //           status: "normal",
      //           shape: {
      //             type: "rect",
      //             fill: "green",
      //             border: null,
      //           },
      //           text: {
      //             font: "inherit",
      //             size: "inherit",
      //             color: "#fff",
      //             align: "left",
      //             bold: true,
      //             italy: false,
      //             strikeThrough: false,
      //             underline: false,
      //           },
      //         },
      //         children: [
      //           {
      //             id: Date.now().toString(),
      //             text: "节点内容2",
      //             parent: null,
      //             width: "auto",
      //             todo: null,
      //             note: null,
      //             imageInfo: null,
      //             marker: null,
      //             codeBlock: null,
      //             expand: true,
      //             styleInfo: {
      //               type: "normal",
      //               status: "normal",
      //               shape: {
      //                 type: "rect",
      //                 fill: "red",
      //                 border: null,
      //               },
      //               text: {
      //                 font: "inherit",
      //                 size: "inherit",
      //                 color: "#fff",
      //                 align: "left",
      //                 bold: true,
      //                 italy: false,
      //                 strikeThrough: false,
      //                 underline: false,
      //               },
      //             },
      //             children: [
      //               {
      //                 id: Date.now().toString(),
      //                 text: "节点内容2",
      //                 parent: null,
      //                 width: "auto",
      //                 todo: null,
      //                 note: null,
      //                 imageInfo: null,
      //                 marker: null,
      //                 codeBlock: null,
      //                 expand: true,
      //                 styleInfo: {
      //                   type: "normal",
      //                   status: "normal",
      //                   shape: {
      //                     type: "rect",
      //                     fill: "red",
      //                     border: null,
      //                   },
      //                   text: {
      //                     font: "inherit",
      //                     size: "inherit",
      //                     color: "#fff",
      //                     align: "left",
      //                     bold: true,
      //                     italy: false,
      //                     strikeThrough: false,
      //                     underline: false,
      //                   },
      //                 },
      //                 children: [],
      //               },
      //               {
      //                 id: Date.now().toString(),
      //                 text: "节点内容2",
      //                 parent: null,
      //                 width: "auto",
      //                 todo: null,
      //                 note: null,
      //                 imageInfo: null,
      //                 marker: null,
      //                 codeBlock: null,
      //                 expand: true,
      //                 styleInfo: {
      //                   type: "normal",
      //                   status: "normal",
      //                   shape: {
      //                     type: "rect",
      //                     fill: "red",
      //                     border: null,
      //                   },
      //                   text: {
      //                     font: "inherit",
      //                     size: "inherit",
      //                     color: "#fff",
      //                     align: "left",
      //                     bold: true,
      //                     italy: false,
      //                     strikeThrough: false,
      //                     underline: false,
      //                   },
      //                 },
      //                 children: [],
      //               },
      //               {
      //                 id: Date.now().toString(),
      //                 text: "节点内容2",
      //                 parent: null,
      //                 width: "auto",
      //                 todo: null,
      //                 note: null,
      //                 imageInfo: null,
      //                 marker: null,
      //                 codeBlock: null,
      //                 expand: true,
      //                 styleInfo: {
      //                   type: "normal",
      //                   status: "normal",
      //                   shape: {
      //                     type: "rect",
      //                     fill: "red",
      //                     border: null,
      //                   },
      //                   text: {
      //                     font: "inherit",
      //                     size: "inherit",
      //                     color: "#fff",
      //                     align: "left",
      //                     bold: true,
      //                     italy: false,
      //                     strikeThrough: false,
      //                     underline: false,
      //                   },
      //                 },
      //                 children: [],
      //               },
      //               {
      //                 id: Date.now().toString(),
      //                 text: "节点内容2",
      //                 parent: null,
      //                 width: "auto",
      //                 todo: null,
      //                 note: null,
      //                 imageInfo: null,
      //                 marker: null,
      //                 codeBlock: null,
      //                 expand: true,
      //                 styleInfo: {
      //                   type: "normal",
      //                   status: "normal",
      //                   shape: {
      //                     type: "rect",
      //                     fill: "red",
      //                     border: null,
      //                   },
      //                   text: {
      //                     font: "inherit",
      //                     size: "inherit",
      //                     color: "#fff",
      //                     align: "left",
      //                     bold: true,
      //                     italy: false,
      //                     strikeThrough: false,
      //                     underline: false,
      //                   },
      //                 },
      //                 children: [],
      //               },
      //             ],
      //           },
      //           {
      //             id: Date.now().toString(),
      //             text: "节点内容3",
      //             parent: null,
      //             width: "auto",
      //             todo: null,
      //             note: null,
      //             imageInfo: null,
      //             marker: null,
      //             codeBlock: null,
      //             expand: true,
      //             styleInfo: {
      //               type: "normal",
      //               status: "normal",
      //               shape: {
      //                 type: "rect",
      //                 fill: "red",
      //                 border: null,
      //               },
      //               text: {
      //                 font: "inherit",
      //                 size: "inherit",
      //                 color: "#fff",
      //                 align: "left",
      //                 bold: true,
      //                 italy: false,
      //                 strikeThrough: false,
      //                 underline: false,
      //               },
      //             },
      //             children: [
      //               {
      //                 id: Date.now().toString(),
      //                 text: "节点内容2",
      //                 parent: null,
      //                 width: "auto",
      //                 todo: null,
      //                 note: null,
      //                 imageInfo: null,
      //                 marker: null,
      //                 codeBlock: null,
      //                 expand: true,
      //                 styleInfo: {
      //                   type: "normal",
      //                   status: "normal",
      //                   shape: {
      //                     type: "rect",
      //                     fill: "red",
      //                     border: null,
      //                   },
      //                   text: {
      //                     font: "inherit",
      //                     size: "inherit",
      //                     color: "#fff",
      //                     align: "left",
      //                     bold: true,
      //                     italy: false,
      //                     strikeThrough: false,
      //                     underline: false,
      //                   },
      //                 },
      //                 children: [],
      //               },
      //             ],
      //           },
      //         ],
      //       },
      //       {
      //         id: Date.now().toString(),
      //         text: "节点内容4",
      //         parent: null,
      //         width: "auto",
      //         todo: null,
      //         note: null,
      //         imageInfo: null,
      //         marker: null,
      //         codeBlock: null,
      //         expand: true,
      //         styleInfo: {
      //           type: "sub",
      //           status: "normal",
      //           shape: {
      //             type: "rect",
      //             fill: "green",
      //             border: null,
      //           },
      //           text: {
      //             font: "inherit",
      //             size: "inherit",
      //             color: "#fff",
      //             align: "left",
      //             bold: true,
      //             italy: false,
      //             strikeThrough: false,
      //             underline: false,
      //           },
      //         },
      //         children: [
      //           {
      //             id: Date.now().toString(),
      //             text: "节点内容2",
      //             parent: null,
      //             width: "auto",
      //             todo: null,
      //             note: null,
      //             imageInfo: null,
      //             marker: null,
      //             codeBlock: null,
      //             expand: true,
      //             styleInfo: {
      //               type: "normal",
      //               status: "normal",
      //               shape: {
      //                 type: "rect",
      //                 fill: "red",
      //                 border: null,
      //               },
      //               text: {
      //                 font: "inherit",
      //                 size: "inherit",
      //                 color: "#fff",
      //                 align: "left",
      //                 bold: true,
      //                 italy: false,
      //                 strikeThrough: false,
      //                 underline: false,
      //               },
      //             },
      //             children: [
      //               {
      //                 id: Date.now().toString(),
      //                 text: "节点内容2",
      //                 parent: null,
      //                 width: "auto",
      //                 todo: null,
      //                 note: null,
      //                 imageInfo: null,
      //                 marker: null,
      //                 codeBlock: null,
      //                 expand: true,
      //                 styleInfo: {
      //                   type: "normal",
      //                   status: "normal",
      //                   shape: {
      //                     type: "rect",
      //                     fill: "red",
      //                     border: null,
      //                   },
      //                   text: {
      //                     font: "inherit",
      //                     size: "inherit",
      //                     color: "#fff",
      //                     align: "left",
      //                     bold: true,
      //                     italy: false,
      //                     strikeThrough: false,
      //                     underline: false,
      //                   },
      //                 },
      //                 children: [],
      //               },
      //               {
      //                 id: Date.now().toString(),
      //                 text: "节点内容2",
      //                 parent: null,
      //                 width: "auto",
      //                 todo: null,
      //                 note: null,
      //                 imageInfo: null,
      //                 marker: null,
      //                 codeBlock: null,
      //                 expand: true,
      //                 styleInfo: {
      //                   type: "normal",
      //                   status: "normal",
      //                   shape: {
      //                     type: "rect",
      //                     fill: "red",
      //                     border: null,
      //                   },
      //                   text: {
      //                     font: "inherit",
      //                     size: "inherit",
      //                     color: "#fff",
      //                     align: "left",
      //                     bold: true,
      //                     italy: false,
      //                     strikeThrough: false,
      //                     underline: false,
      //                   },
      //                 },
      //                 children: [],
      //               },
      //               {
      //                 id: Date.now().toString(),
      //                 text: "节点内容2",
      //                 parent: null,
      //                 width: "auto",
      //                 todo: null,
      //                 note: null,
      //                 imageInfo: null,
      //                 marker: null,
      //                 codeBlock: null,
      //                 expand: true,
      //                 styleInfo: {
      //                   type: "normal",
      //                   status: "normal",
      //                   shape: {
      //                     type: "rect",
      //                     fill: "red",
      //                     border: null,
      //                   },
      //                   text: {
      //                     font: "inherit",
      //                     size: "inherit",
      //                     color: "#fff",
      //                     align: "left",
      //                     bold: true,
      //                     italy: false,
      //                     strikeThrough: false,
      //                     underline: false,
      //                   },
      //                 },
      //                 children: [],
      //               },
      //               {
      //                 id: Date.now().toString(),
      //                 text: "节点内容2",
      //                 parent: null,
      //                 width: "auto",
      //                 todo: null,
      //                 note: null,
      //                 imageInfo: null,
      //                 marker: null,
      //                 codeBlock: null,
      //                 expand: true,
      //                 styleInfo: {
      //                   type: "normal",
      //                   status: "normal",
      //                   shape: {
      //                     type: "rect",
      //                     fill: "red",
      //                     border: null,
      //                   },
      //                   text: {
      //                     font: "inherit",
      //                     size: "inherit",
      //                     color: "#fff",
      //                     align: "left",
      //                     bold: true,
      //                     italy: false,
      //                     strikeThrough: false,
      //                     underline: false,
      //                   },
      //                 },
      //                 children: [],
      //               },
      //             ],
      //           },
      //           {
      //             id: Date.now().toString(),
      //             text: "节点内容3",
      //             parent: null,
      //             width: "auto",
      //             todo: null,
      //             note: null,
      //             imageInfo: null,
      //             marker: null,
      //             codeBlock: null,
      //             expand: true,
      //             styleInfo: {
      //               type: "normal",
      //               status: "normal",
      //               shape: {
      //                 type: "rect",
      //                 fill: "red",
      //                 border: null,
      //               },
      //               text: {
      //                 font: "inherit",
      //                 size: "inherit",
      //                 color: "#fff",
      //                 align: "left",
      //                 bold: true,
      //                 italy: false,
      //                 strikeThrough: false,
      //                 underline: false,
      //               },
      //             },
      //             children: [
      //               {
      //                 id: Date.now().toString(),
      //                 text: "节点内容2",
      //                 parent: null,
      //                 width: "auto",
      //                 todo: null,
      //                 note: null,
      //                 imageInfo: null,
      //                 marker: null,
      //                 codeBlock: null,
      //                 expand: true,
      //                 styleInfo: {
      //                   type: "normal",
      //                   status: "normal",
      //                   shape: {
      //                     type: "rect",
      //                     fill: "red",
      //                     border: null,
      //                   },
      //                   text: {
      //                     font: "inherit",
      //                     size: "inherit",
      //                     color: "#fff",
      //                     align: "left",
      //                     bold: true,
      //                     italy: false,
      //                     strikeThrough: false,
      //                     underline: false,
      //                   },
      //                 },
      //                 children: [],
      //               },
      //             ],
      //           },
      //         ],
      //       },
      //     ],
      //   },
      // ],
    });
  };

  useEffect(() => {
    initDetail();
  }, []);
  const cusTitle = (
    <div className="flex-1 w-full flex items-center pl-20 justify-between relative">
      <div className="flex items-center space-x-2">
        <Button variant="ghost" size="sm">
          <House className="size-5" />
        </Button>
        <div className="font-bold text-lg">{root.text || "OMind"}</div>
      </div>
      <div className="flex items-center space-x-3 absolute left-1/2 top-1/2 -translate-1/2">
        <div className="flex flex-col items-center">
          <Button variant="ghost" size="sm">
            <svg
              xmlns="http://www.w3.org/2000/svg"
              width="1em"
              height="1em"
              className="size-5"
              viewBox="0 0 1024 1024"
            >
              <path
                fill="currentColor"
                d="M672 432c-120.3 0-219.9 88.5-237.3 204H320c-15.5 0-28-12.5-28-28V244h291c14.2 35.2 48.7 60 89 60c53 0 96-43 96-96s-43-96-96-96c-40.3 0-74.8 24.8-89 60H112v72h108v364c0 55.2 44.8 100 100 100h114.7c17.4 115.5 117 204 237.3 204c132.5 0 240-107.5 240-240S804.5 432 672 432m128 266c0 4.4-3.6 8-8 8h-86v86c0 4.4-3.6 8-8 8h-52c-4.4 0-8-3.6-8-8v-86h-86c-4.4 0-8-3.6-8-8v-52c0-4.4 3.6-8 8-8h86v-86c0-4.4 3.6-8 8-8h52c4.4 0 8 3.6 8 8v86h86c4.4 0 8 3.6 8 8z"
              ></path>
            </svg>
          </Button>
          <div className="text-xs">主题</div>
        </div>
        <div className="flex flex-col items-center">
          <Button variant="ghost" size="sm">
            <svg
              xmlns="http://www.w3.org/2000/svg"
              width="1em"
              height="1em"
              className="size-5"
              viewBox="0 0 1024 1024"
            >
              <path
                fill="currentColor"
                d="M688 240c-138 0-252 102.8-269.6 236H249c-14.2-35.2-48.7-60-89-60c-53 0-96 43-96 96s43 96 96 96c40.3 0 74.8-24.8 89-60h169.3C436 681.2 550 784 688 784c150.2 0 272-121.8 272-272S838.2 240 688 240m128 298c0 4.4-3.6 8-8 8h-86v86c0 4.4-3.6 8-8 8h-52c-4.4 0-8-3.6-8-8v-86h-86c-4.4 0-8-3.6-8-8v-52c0-4.4 3.6-8 8-8h86v-86c0-4.4 3.6-8 8-8h52c4.4 0 8 3.6 8 8v86h86c4.4 0 8 3.6 8 8z"
              ></path>
            </svg>
          </Button>
          <div className="text-xs">细分主题</div>
        </div>
        <div className=" h-[20px] w-[1px] bg-black/30 mx-3"></div>
        <div className="flex flex-col items-center">
          <Button variant="ghost" size="sm">
            <svg
              xmlns="http://www.w3.org/2000/svg"
              width="1em"
              height="1em"
              className="size-5"
              viewBox="0 0 256 256"
            >
              <g fill="currentColor">
                <path
                  d="M80 176a32 32 0 1 1-32-32a32 32 0 0 1 32 32"
                  opacity={0.2}
                ></path>
                <path d="m245.66 74.34l-32-32a8 8 0 0 0-11.32 11.32L220.69 72H208c-49.33 0-61.05 28.12-71.38 52.92c-9.38 22.51-16.92 40.59-49.48 42.84a40 40 0 1 0 .1 16c43.26-2.65 54.34-29.15 64.14-52.69C161.41 107 169.33 88 208 88h12.69l-18.35 18.34a8 8 0 0 0 11.32 11.32l32-32a8 8 0 0 0 0-11.32M48 200a24 24 0 1 1 24-24a24 24 0 0 1-24 24"></path>
              </g>
            </svg>
          </Button>
          <div className="text-xs">联系</div>
        </div>
        <div className="flex flex-col items-center">
          <Button variant="ghost" size="sm">
            <svg
              xmlns="http://www.w3.org/2000/svg"
              width="1em"
              height="1em"
              viewBox="0 0 24 24"
            >
              <g
                fill="none"
                stroke="currentColor"
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={1.5}
                color="currentColor"
              >
                <path d="M14 16c.924 0 1.673-.512 1.673-1.143c0-1.22.014-1.723 1.082-2.453c.327-.223.327-.585 0-.808c-1.068-.73-1.082-1.232-1.082-2.453C15.673 8.512 14.924 8 14 8m-4 8c-.924 0-1.673-.512-1.673-1.143c0-1.22-.014-1.723-1.082-2.453c-.327-.223-.327-.585 0-.808c1.068-.73 1.082-1.232 1.082-2.453C8.327 8.512 9.076 8 10 8"></path>
                <path d="M2.5 12c0-4.478 0-6.718 1.391-8.109S7.521 2.5 12 2.5c4.478 0 6.718 0 8.109 1.391S21.5 7.521 21.5 12c0 4.478 0 6.718-1.391 8.109S16.479 21.5 12 21.5c-4.478 0-6.718 0-8.109-1.391S2.5 16.479 2.5 12"></path>
              </g>
            </svg>
          </Button>
          <div className="text-xs">概要</div>
        </div>
        <div className="flex flex-col items-center">
          <Button variant="ghost" size="sm">
            <svg
              xmlns="http://www.w3.org/2000/svg"
              width="1em"
              height="1em"
              viewBox="0 0 256 256"
            >
              <path
                fill="currentColor"
                d="M80 48a8 8 0 0 1-8 8H40v16a8 8 0 0 1-16 0V56a16 16 0 0 1 16-16h32a8 8 0 0 1 8 8M32 152a8 8 0 0 0 8-8v-32a8 8 0 0 0-16 0v32a8 8 0 0 0 8 8m40 48H40v-16a8 8 0 0 0-16 0v16a16 16 0 0 0 16 16h32a8 8 0 0 0 0-16m72 0h-32a8 8 0 0 0 0 16h32a8 8 0 0 0 0-16m80-24a8 8 0 0 0-8 8v16h-32a8 8 0 0 0 0 16h32a16 16 0 0 0 16-16v-16a8 8 0 0 0-8-8m0-72a8 8 0 0 0-8 8v32a8 8 0 0 0 16 0v-32a8 8 0 0 0-8-8m-8-64h-32a8 8 0 0 0 0 16h32v16a8 8 0 0 0 16 0V56a16 16 0 0 0-16-16m-72 0h-32a8 8 0 0 0 0 16h32a8 8 0 0 0 0-16"
              ></path>
            </svg>
          </Button>
          <div className="text-xs">外框</div>
        </div>
        <div className="flex flex-col items-center">
          <Button variant="ghost" size="sm">
            <svg
              xmlns="http://www.w3.org/2000/svg"
              width="1em"
              height="1em"
              viewBox="0 0 24 24"
            >
              <g fill="none">
                <path d="m12.593 23.258l-.011.002l-.071.035l-.02.004l-.014-.004l-.071-.035q-.016-.005-.024.005l-.004.01l-.017.428l.005.02l.01.013l.104.074l.015.004l.012-.004l.104-.074l.012-.016l.004-.017l-.017-.427q-.004-.016-.017-.018m.265-.113l-.013.002l-.185.093l-.01.01l-.003.011l.018.43l.005.012l.008.007l.201.093q.019.005.029-.008l.004-.014l-.034-.614q-.005-.018-.02-.022m-.715.002a.02.02 0 0 0-.027.006l-.006.014l-.034.614q.001.018.017.024l.015-.002l.201-.093l.01-.008l.004-.011l.017-.43l-.003-.012l-.01-.01z"></path>
                <path
                  fill="currentColor"
                  d="M12 2c5.523 0 10 4.477 10 10s-4.477 10-10 10S2 17.523 2 12S6.477 2 12 2m0 2a8 8 0 1 0 0 16a8 8 0 0 0 0-16m2.8 9.857a1 1 0 1 1 1.4 1.428A5.98 5.98 0 0 1 12 17a5.98 5.98 0 0 1-4.2-1.715a1 1 0 0 1 1.4-1.428A3.98 3.98 0 0 0 12 15c1.09 0 2.077-.435 2.8-1.143M8.5 8a1.5 1.5 0 1 1 0 3a1.5 1.5 0 0 1 0-3m7 0a1.5 1.5 0 1 1 0 3a1.5 1.5 0 0 1 0-3"
                ></path>
              </g>
            </svg>
          </Button>
          <div className="text-xs">标记</div>
        </div>
        <div className="flex flex-col items-center">
          <Button variant="ghost" size="sm">
            <svg
              xmlns="http://www.w3.org/2000/svg"
              width="1em"
              height="1em"
              viewBox="0 0 24 24"
            >
              <path
                fill="currentColor"
                d="m18 15l-.001 3H21v2h-3.001L18 23h-2l-.001-3H13v-2h2.999L16 15zm-7 3v2H3v-2zm10-7v2H3v-2zm0-7v2H3V4z"
              ></path>
            </svg>
          </Button>
          <div className="text-xs">插入</div>
        </div>
      </div>
      <div className="flex items-center space-x-2">
        <div className="flex flex-col items-center">
          <Button variant="ghost" size="sm">
            <PanelRightOpen className="size-5" />
          </Button>
          <div className="text-xs">侧栏</div>
        </div>
        <div className="flex flex-col items-center">
          <Button variant="ghost" size="sm">
            <SquareArrowOutUpRight className="size-5" />
          </Button>
          <div className="text-xs ">导出</div>
        </div>
      </div>
    </div>
  );

  useEffect(() => {
    if (!fileInfo) return;
    om.current = new OMind(".svg-container", {
      onZoom: (e) => {
        setCurScale(e.transform.k);
      },
      fileData: fileInfo,
    });

    return () => {
      om.current?.destroy();
    };
  }, [fileInfo]);

  return (
    <div className="flex flex-col h-screen bg-[#EDF0F2]">
      <WindowHeader
        title={cusTitle}
        className="h-[60px] bg-transparent border-0"
      />
      <div className="p-2 pt-0 h-[calc(100vh-90px)]">
        <div className="svg-container relative bg-white rounded-2xl h-full"></div>
      </div>
      <div className="h-[30px] flex items-center px-2 text-sm justify-end pb-2">
        <div>主题：{fileInfo.nodes?.length || 3}</div>
        <div className="h-[12px] bg-black/30 w-[1px] mx-3"></div>
        <div>缩放：{(curScale * 100).toFixed(0)}%</div>
      </div>
      {loading && (
        <div className="absolute w-full h-full bg-blue-50">
          <Loader className="animate-spin" />
        </div>
      )}
    </div>
  );
}
