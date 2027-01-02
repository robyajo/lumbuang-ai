import { useState } from "react"
import { Link, redirect, useNavigate } from "react-router"
import { ArrowUpIcon, MessagesSquareIcon, RotateCcwIcon, SquareIcon, SquarePenIcon } from "lucide-react"
import type { Route } from "./+types/chat"
import { ChatMarkdown } from "~/components/chat-markdown"
import { PageHeader } from "~/components/page-header"
import { Bubble, BubbleContent } from "~/components/ui/bubble"
import { Button } from "~/components/ui/button"
import { CodeBlockCopyButton } from "~/components/ui/code-block"
import { Empty, EmptyDescription, EmptyHeader, EmptyMedia, EmptyTitle } from "~/components/ui/empty"
import { Input } from "~/components/ui/input"
import {
  InputGroup,
  InputGroupAddon,
  InputGroupButton,
  InputGroupTextarea,
} from "~/components/ui/input-group"
import { Label } from "~/components/ui/label"
import { Message, MessageContent, MessageFooter } from "~/components/ui/message"
import {
  MessageScroller,
  MessageScrollerButton,
  MessageScrollerContent,
  MessageScrollerItem,
  MessageScrollerProvider,
  MessageScrollerViewport,
} from "~/components/ui/message-scroller"
import { NativeSelect, NativeSelectOption } from "~/components/ui/native-select"
import { useChat } from "~/hooks/use-chat"
import { chatModels, type ChatMessage } from "~/lib/chat"
import { pageMeta } from "~/lib/seo"
import { requireUser } from "~/.server/auth"
import { listKeys } from "~/.server/vault"

const OTHER_MODEL = "__other__"

export function meta({ matches }: Route.MetaArgs) {
  return pageMeta({
    title: "Uji coba chat",
    description: "Coba kunci yang tersimpan lewat percakapan langsung.",
    path: "/admin/chat",
    matches,
    index: false,
  })
}

export async function loader({ request, params }: Route.LoaderArgs) {
  const user = await requireUser(request)
  const keys = await listKeys(user)

  if (!params.id) {
    if (keys[0]) {
      throw redirect(`/admin/chat/${keys[0].id}`)
    }
    return { keys: [], active: null }
  }

  const key = keys.find((item) => item.id === Number(params.id))
  if (!key) {
    throw new Response("Kunci tidak ditemukan", { status: 404 })
  }

  return {
    keys: keys.map(({ id, name, providerName }) => ({ id, name, providerName })),
    active: {
      id: key.id,
      providerName: key.providerName,
      models: chatModels(key.detectedModels, key.baseUrl || key.defaultBaseUrl || ""),
    },
  }
}

export default function ChatPage({ loaderData }: Route.ComponentProps) {
  if (!loaderData.active) {
    return (
      <div className="flex flex-1 flex-col gap-6">
        <PageHeader title="Uji coba chat" description="Coba kunci yang tersimpan lewat percakapan langsung." />
        <Empty>
          <EmptyHeader>
            <EmptyMedia variant="icon">
              <MessagesSquareIcon />
            </EmptyMedia>
            <EmptyTitle>Belum ada kunci</EmptyTitle>
            <EmptyDescription>Simpan satu API key dulu, lalu coba di sini.</EmptyDescription>
          </EmptyHeader>
          <Button nativeButton={false} render={<Link to="/admin/keys/new" />}>
            Tambah kunci
          </Button>
        </Empty>
      </div>
    )
  }

  // `key` memulai percakapan baru saat kunci diganti.
  return <ChatRoom key={loaderData.active.id} keys={loaderData.keys} active={loaderData.active} />
}

type ChatRoomProps = {
  keys: { id: number; name: string; providerName: string }[]
  active: { id: number; providerName: string; models: string[] }
}

function ChatRoom({ keys, active }: ChatRoomProps) {
  const navigate = useNavigate()
  const chat = useChat(active.id)
  const [modelChoice, setModelChoice] = useState(active.models[0] ?? OTHER_MODEL)
  const [customModel, setCustomModel] = useState("")
  const [draft, setDraft] = useState("")

  const isOtherModel = modelChoice === OTHER_MODEL
  const model = isOtherModel ? customModel.trim() : modelChoice
  const canSend = Boolean(model && draft.trim()) && !chat.isStreaming

  function submit() {
    if (!canSend) {
      return
    }
    chat.send(model, draft.trim())
    setDraft("")
  }

  return (
    <div className="flex h-[calc(100svh-10rem)] min-h-112 flex-col gap-4 md:h-[calc(100svh-3rem)]">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <h1 className="text-2xl font-medium tracking-tight">Uji coba chat</h1>
        <Button variant="outline" disabled={chat.messages.length === 0} onClick={chat.reset}>
          <SquarePenIcon data-icon="inline-start" />
          Percakapan baru
        </Button>
      </div>

      <div className="grid gap-3 sm:grid-cols-2">
        <div className="flex min-w-0 flex-col gap-1.5">
          <Label htmlFor="chat-key">Kunci</Label>
          <NativeSelect
            id="chat-key"
            className="w-full"
            value={active.id}
            onChange={(event) => navigate(`/admin/chat/${event.target.value}`)}
          >
            {keys.map((key) => (
              <NativeSelectOption key={key.id} value={key.id}>
                {key.name} · {key.providerName}
              </NativeSelectOption>
            ))}
          </NativeSelect>
        </div>
        <div className="flex min-w-0 flex-col gap-1.5">
          <Label htmlFor={active.models.length > 0 ? "chat-model" : "chat-custom-model"}>Model</Label>
          {active.models.length > 0 ? (
            <NativeSelect
              id="chat-model"
              className="w-full"
              value={modelChoice}
              onChange={(event) => setModelChoice(event.target.value)}
            >
              {active.models.map((item) => (
                <NativeSelectOption key={item} value={item}>
                  {item}
                </NativeSelectOption>
              ))}
              <NativeSelectOption value={OTHER_MODEL}>Model lain…</NativeSelectOption>
            </NativeSelect>
          ) : null}
          {isOtherModel ? (
            <Input
              id="chat-custom-model"
              aria-label="Nama model"
              placeholder="Tulis nama model dari penyedia"
              maxLength={200}
              value={customModel}
              onChange={(event) => setCustomModel(event.target.value)}
            />
          ) : null}
          {active.models.length === 0 ? (
            <p className="text-xs text-muted-foreground">
              Daftar model belum ada.{" "}
              <Link to={`/admin/keys/${active.id}`} className="underline underline-offset-3">
                Cek kemampuan
              </Link>{" "}
              untuk mengisinya otomatis.
            </p>
          ) : null}
        </div>
      </div>

      <div className="flex min-h-0 flex-1 flex-col overflow-hidden rounded-xl border bg-card">
        {chat.messages.length === 0 ? (
          <Empty>
            <EmptyHeader>
              <EmptyMedia variant="icon">
                <MessagesSquareIcon />
              </EmptyMedia>
              <EmptyTitle>Mulai percakapan</EmptyTitle>
              <EmptyDescription>
                Pesan dikirim ke {active.providerName} dan memakai saldo kunci ini. Percakapan tidak
                disimpan.
              </EmptyDescription>
            </EmptyHeader>
          </Empty>
        ) : (
          <MessageScrollerProvider autoScroll>
            <MessageScroller className="flex-1">
              <MessageScrollerViewport>
                <MessageScrollerContent className="mx-auto w-full max-w-3xl p-4" aria-busy={chat.isStreaming}>
                  {chat.messages.map((message, index) => {
                    const isLast = index === chat.messages.length - 1
                    return (
                      <MessageScrollerItem
                        key={message.id}
                        messageId={message.id}
                        scrollAnchor={message.role === "user"}
                      >
                        {message.role === "user" ? (
                          <UserMessage message={message} />
                        ) : (
                          <AssistantMessage
                            message={message}
                            isStreaming={isLast && chat.isStreaming}
                            onRetry={
                              isLast && !chat.isStreaming && model ? () => chat.retry(model) : undefined
                            }
                          />
                        )}
                      </MessageScrollerItem>
                    )
                  })}
                </MessageScrollerContent>
              </MessageScrollerViewport>
              <MessageScrollerButton aria-label="Ke pesan terbaru" />
            </MessageScroller>
          </MessageScrollerProvider>
        )}

        <form
          className="mx-auto w-full max-w-3xl p-3 pt-0"
          onSubmit={(event) => {
            event.preventDefault()
            submit()
          }}
        >
          <InputGroup className="bg-background">
            <InputGroupTextarea
              aria-label="Pesan"
              placeholder="Tulis pesan…"
              className="max-h-40 min-h-12"
              maxLength={100_000}
              value={draft}
              onChange={(event) => setDraft(event.target.value)}
              onKeyDown={(event) => {
                if (event.key === "Enter" && !event.shiftKey && !event.nativeEvent.isComposing) {
                  event.preventDefault()
                  submit()
                }
              }}
            />
            <InputGroupAddon align="block-end">
              <span className="hidden text-xs font-normal sm:inline">
                Enter untuk kirim, Shift+Enter untuk baris baru
              </span>
              {chat.isStreaming ? (
                <InputGroupButton
                  variant="outline"
                  size="icon-sm"
                  className="ml-auto"
                  aria-label="Hentikan jawaban"
                  onClick={chat.stop}
                >
                  <SquareIcon />
                </InputGroupButton>
              ) : (
                <InputGroupButton
                  type="submit"
                  variant="default"
                  size="icon-sm"
                  className="ml-auto"
                  aria-label="Kirim pesan"
                  disabled={!canSend}
                >
                  <ArrowUpIcon />
                </InputGroupButton>
              )}
            </InputGroupAddon>
          </InputGroup>
        </form>
      </div>
    </div>
  )
}

function UserMessage({ message }: { message: ChatMessage }) {
  return (
    <Message align="end">
      <MessageContent>
        <Bubble align="end" variant="secondary">
          <BubbleContent className="whitespace-pre-wrap">{message.content}</BubbleContent>
        </Bubble>
      </MessageContent>
    </Message>
  )
}

function AssistantMessage({
  message,
  isStreaming,
  onRetry,
}: {
  message: ChatMessage
  isStreaming: boolean
  onRetry?: () => void
}) {
  return (
    <Message>
      <MessageContent>
        {message.reasoning ? (
          <details className="text-sm text-muted-foreground">
            <summary className="w-fit cursor-pointer">Proses berpikir</summary>
            <p className="mt-2 border-l-2 pl-3 whitespace-pre-wrap">{message.reasoning}</p>
          </details>
        ) : null}
        {message.content ? (
          <Bubble variant="ghost">
            <BubbleContent>
              <ChatMarkdown>{message.content}</ChatMarkdown>
            </BubbleContent>
          </Bubble>
        ) : null}
        {isStreaming && !message.content ? (
          <p role="status" className="text-sm text-muted-foreground">
            Menunggu jawaban…
          </p>
        ) : null}
        {message.error ? (
          <Bubble variant="destructive">
            <BubbleContent role="alert">{message.error}</BubbleContent>
          </Bubble>
        ) : null}
        {isStreaming ? null : (
          <MessageFooter className="gap-1 px-0">
            {message.content ? (
              <CodeBlockCopyButton value={message.content} aria-label="Salin jawaban" />
            ) : null}
            {onRetry ? (
              <Button variant="ghost" size="xs" onClick={onRetry}>
                <RotateCcwIcon data-icon="inline-start" />
                Coba lagi
              </Button>
            ) : null}
          </MessageFooter>
        )}
      </MessageContent>
    </Message>
  )
}
