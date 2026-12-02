import {
  Avatar,
  AvatarFallback,
} from "../../ui/avatar"
import { Button } from "../../ui/button"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "../../ui/dropdown-menu"
import { useTaskActions } from "../task-actions"

export function UserNav() {
  const { profile, favoritesOnly, setFavoritesOnly, setProfileOpen, exportTasks } = useTaskActions()
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="ghost" className="relative h-8 w-8 rounded-full" aria-label={"打开" + profile.name + "的菜单"}>
          <Avatar className="h-9 w-9">
            <AvatarFallback>{profile.name.slice(0, 1)}</AvatarFallback>
          </Avatar>
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent className="w-56" align="end" forceMount>
        <DropdownMenuLabel className="font-normal">
          <div className="flex flex-col space-y-1">
            <p className="text-sm leading-none font-medium">{profile.name}</p>
            <p className="text-sm leading-none text-muted-foreground">
              {profile.role}
            </p>
          </div>
        </DropdownMenuLabel>
        <DropdownMenuSeparator />
        <DropdownMenuGroup>
          <DropdownMenuItem onSelect={() => requestAnimationFrame(() => setProfileOpen(true))}>编辑成员资料</DropdownMenuItem>
          <DropdownMenuItem onSelect={() => setFavoritesOnly(!favoritesOnly)}>{favoritesOnly ? "显示全部任务" : "仅看收藏任务"}</DropdownMenuItem>
          <DropdownMenuItem onSelect={exportTasks}>导出任务文件</DropdownMenuItem>
        </DropdownMenuGroup>
      </DropdownMenuContent>
    </DropdownMenu>
  )
}
