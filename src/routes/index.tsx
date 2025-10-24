import { createFileRoute } from "@tanstack/react-router";
import {
  ChevronDown,
  Clock,
  FileText,
  Loader,
  Plus,
  Settings,
} from "lucide-react";
import { useState } from "react";
import { OpenLocalFile } from "wailsjs/go/main/App";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { WindowHeader } from "@/components/base/window/header";
import {
  HoverCard,
  HoverCardContent,
  HoverCardTrigger,
} from "@/components/ui/hover-card";

export const Route = createFileRoute("/")({
  component: Home,
});

function Home() {
  const [loading, setLoading] = useState(false);

  const navigate = Route.useNavigate();
  const openFile = async () => {
    setLoading(true);
    try {
      const fileId = await OpenLocalFile();
      navigate({ to: `/detail/$fileId`, params: { fileId } });
    } catch (error) {
      console.log(error);
    } finally {
      setLoading(false);
    }
  };
  const onCreate = () => {
    navigate({ to: `/detail/$fileId`, params: { fileId: "create" } });
  };

  return (
    <div className="flex flex-col h-screen bg-white">
      <WindowHeader title="OMind" showMaximize={false} showMinimize={false} />
      <div className="flex flex-1 select-none relative">
        {/* Left Sidebar */}
        <div className="w-60 border-r border-gray-200 flex flex-col">
          {/* User Profile */}
          <div className="p-4 border-b border-gray-200">
            <div className="flex items-center gap-2">
              <Avatar className="h-8 w-8">
                <AvatarFallback className="text-gray-500 text-sm bg-gray-100">
                  us
                </AvatarFallback>
              </Avatar>
              <span className="text-sm text-gray-700 group flex items-center">
                user-name
                <HoverCard openDelay={100}>
                  <HoverCardTrigger asChild>
                    <Button
                      variant="ghost"
                      className="group-hover:opacity-100 size-6 opacity-0 transition-opacity group-hover:delay-0 delay-300"
                      size="sm"
                    >
                      <ChevronDown className=" size-4" />
                    </Button>
                  </HoverCardTrigger>
                  <HoverCardContent className="w-40 p-2">
                    <Button
                      variant="ghost"
                      className="w-full p-2 rounded-md justify-start"
                    >
                      我的账户
                    </Button>
                    <Button
                      variant="ghost"
                      className="w-full p-2 rounded-md justify-start"
                    >
                      退出登录
                    </Button>
                  </HoverCardContent>
                </HoverCard>
              </span>
            </div>
          </div>

          {/* Navigation Items */}
          <div className="flex-1">
            <nav className="space-y-1 p-2">
              <Button variant="secondary" className="w-full justify-start ">
                <Clock className="h-5 w-5 mr-2" />
                <span>最近</span>
              </Button>
              <Button
                variant="ghost"
                className="w-full justify-start"
                onClick={() => openFile()}
              >
                <FileText className="h-5 w-5 mr-2" />
                <span>打开本地文件</span>
              </Button>
            </nav>
          </div>

          <Separator />

          {/* Bottom Navigation */}
          <div className="p-2">
            <Button variant="ghost" className="w-full justify-start">
              <Settings className="h-5 w-5 mr-2" />
              <span>首选项</span>
            </Button>
          </div>
        </div>

        {/* Main Content */}
        <div className="flex-1 overflow-auto">
          <div className="p-6">
            <h1 className="text-xl font-medium mb-6">最近</h1>

            <div className="grid grid-cols-4 gap-4 cursor-default">
              <div onClick={onCreate}>
                <div className="overflow-hidden rounded-md border hover:shadow-md transition-shadow p-0 h-[120px]">
                  <div className="h-full flex items-center justify-center bg-gray-50">
                    <Plus className="h-10 w-10 text-gray-300" />
                  </div>
                </div>
                <div className="px-3 py-2 text-center">
                  <p className="text-sm">新建导图</p>
                </div>
              </div>
            </div>
          </div>
        </div>
        {/* loading */}
        {loading && (
          <div className="absolute w-full h-full bg-black/30 flex flex-col text-blue-400 justify-center items-center">
            <Loader className="animate-spin mb-1" />
            <div>loading...</div>
          </div>
        )}
      </div>
    </div>
  );
}
