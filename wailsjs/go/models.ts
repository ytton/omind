export namespace utils {
	
	export class ImageInfo {
	    srcId: string;
	    width: number;
	    height: number;
	    position: string;
	
	    static createFrom(source: any = {}) {
	        return new ImageInfo(source);
	    }
	
	    constructor(source: any = {}) {
	        if ('string' === typeof source) source = JSON.parse(source);
	        this.srcId = source["srcId"];
	        this.width = source["width"];
	        this.height = source["height"];
	        this.position = source["position"];
	    }
	}
	export class NodeTextInfo {
	    font: string;
	    size: string;
	    color: string;
	    align: string;
	    bold: boolean;
	    italic: boolean;
	    strikethrough: boolean;
	    underline: boolean;
	
	    static createFrom(source: any = {}) {
	        return new NodeTextInfo(source);
	    }
	
	    constructor(source: any = {}) {
	        if ('string' === typeof source) source = JSON.parse(source);
	        this.font = source["font"];
	        this.size = source["size"];
	        this.color = source["color"];
	        this.align = source["align"];
	        this.bold = source["bold"];
	        this.italic = source["italic"];
	        this.strikethrough = source["strikethrough"];
	        this.underline = source["underline"];
	    }
	}
	export class Shape {
	    type: string;
	    fill: string;
	    border: string;
	
	    static createFrom(source: any = {}) {
	        return new Shape(source);
	    }
	
	    constructor(source: any = {}) {
	        if ('string' === typeof source) source = JSON.parse(source);
	        this.type = source["type"];
	        this.fill = source["fill"];
	        this.border = source["border"];
	    }
	}
	export class NodeStyle {
	    type: string;
	    status: string;
	    shape: Shape;
	    // Go type: NodeTextInfo
	    text: any;
	
	    static createFrom(source: any = {}) {
	        return new NodeStyle(source);
	    }
	
	    constructor(source: any = {}) {
	        if ('string' === typeof source) source = JSON.parse(source);
	        this.type = source["type"];
	        this.status = source["status"];
	        this.shape = this.convertValues(source["shape"], Shape);
	        this.text = this.convertValues(source["text"], null);
	    }
	
		convertValues(a: any, classs: any, asMap: boolean = false): any {
		    if (!a) {
		        return a;
		    }
		    if (a.slice && a.map) {
		        return (a as any[]).map(elem => this.convertValues(elem, classs));
		    } else if ("object" === typeof a) {
		        if (asMap) {
		            for (const key of Object.keys(a)) {
		                a[key] = new classs(a[key]);
		            }
		            return a;
		        }
		        return new classs(a);
		    }
		    return a;
		}
	}
	export class Node {
	    id: string;
	    text: string;
	    parent: string;
	    width: string;
	    todos: string[];
	    note: string;
	    imageInfo: ImageInfo;
	    marks: string[];
	    codeBlock: string;
	    Expand: string;
	    styleInfo: NodeStyle;
	    children: Node[];
	
	    static createFrom(source: any = {}) {
	        return new Node(source);
	    }
	
	    constructor(source: any = {}) {
	        if ('string' === typeof source) source = JSON.parse(source);
	        this.id = source["id"];
	        this.text = source["text"];
	        this.parent = source["parent"];
	        this.width = source["width"];
	        this.todos = source["todos"];
	        this.note = source["note"];
	        this.imageInfo = this.convertValues(source["imageInfo"], ImageInfo);
	        this.marks = source["marks"];
	        this.codeBlock = source["codeBlock"];
	        this.Expand = source["Expand"];
	        this.styleInfo = this.convertValues(source["styleInfo"], NodeStyle);
	        this.children = this.convertValues(source["children"], Node);
	    }
	
		convertValues(a: any, classs: any, asMap: boolean = false): any {
		    if (!a) {
		        return a;
		    }
		    if (a.slice && a.map) {
		        return (a as any[]).map(elem => this.convertValues(elem, classs));
		    } else if ("object" === typeof a) {
		        if (asMap) {
		            for (const key of Object.keys(a)) {
		                a[key] = new classs(a[key]);
		            }
		            return a;
		        }
		        return new classs(a);
		    }
		    return a;
		}
	}
	
	export class RootStyle {
	    background: string;
	    font: string;
	    lineSize: string;
	    colorful: boolean;
	    colors: string[];
	
	    static createFrom(source: any = {}) {
	        return new RootStyle(source);
	    }
	
	    constructor(source: any = {}) {
	        if ('string' === typeof source) source = JSON.parse(source);
	        this.background = source["background"];
	        this.font = source["font"];
	        this.lineSize = source["lineSize"];
	        this.colorful = source["colorful"];
	        this.colors = source["colors"];
	    }
	}
	export class OMindMap {
	    style: RootStyle;
	    nodes: Node[];
	
	    static createFrom(source: any = {}) {
	        return new OMindMap(source);
	    }
	
	    constructor(source: any = {}) {
	        if ('string' === typeof source) source = JSON.parse(source);
	        this.style = this.convertValues(source["style"], RootStyle);
	        this.nodes = this.convertValues(source["nodes"], Node);
	    }
	
		convertValues(a: any, classs: any, asMap: boolean = false): any {
		    if (!a) {
		        return a;
		    }
		    if (a.slice && a.map) {
		        return (a as any[]).map(elem => this.convertValues(elem, classs));
		    } else if ("object" === typeof a) {
		        if (asMap) {
		            for (const key of Object.keys(a)) {
		                a[key] = new classs(a[key]);
		            }
		            return a;
		        }
		        return new classs(a);
		    }
		    return a;
		}
	}
	export class RecentFile {
	    id: string;
	    path: string;
	    name: string;
	    // Go type: time
	    lastOpened: any;
	
	    static createFrom(source: any = {}) {
	        return new RecentFile(source);
	    }
	
	    constructor(source: any = {}) {
	        if ('string' === typeof source) source = JSON.parse(source);
	        this.id = source["id"];
	        this.path = source["path"];
	        this.name = source["name"];
	        this.lastOpened = this.convertValues(source["lastOpened"], null);
	    }
	
		convertValues(a: any, classs: any, asMap: boolean = false): any {
		    if (!a) {
		        return a;
		    }
		    if (a.slice && a.map) {
		        return (a as any[]).map(elem => this.convertValues(elem, classs));
		    } else if ("object" === typeof a) {
		        if (asMap) {
		            for (const key of Object.keys(a)) {
		                a[key] = new classs(a[key]);
		            }
		            return a;
		        }
		        return new classs(a);
		    }
		    return a;
		}
	}
	

}

