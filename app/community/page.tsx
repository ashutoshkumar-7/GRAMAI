"use client"

import { useState } from "react"
import { useTranslation } from "@/lib/useTranslation"
import { ArrowLeft, Mic, Send, X, CheckCircle, Users, Reply, ChevronDown, PenTool, Lightbulb, Trash2 } from "lucide-react"
import { useRouter } from "next/navigation"

interface Reply {
  id: string
  farmer: string
  location: string
  content: string
  helpful: number
  notHelpful: number
  userHelpfulChoice?: "helpful" | "notHelpful" | null
}

interface FarmerPost {
  id: string
  type: "tip" | "question"
  farmer: string
  location: string
  crop?: string
  landType?: string
  season?: string
  farmingTag?: string
  farmSize?: string
  content: string
  verified: boolean
  helpful: number
  notHelpful: number
  replies: Reply[]
  userHelpfulChoice?: "helpful" | "notHelpful" | null
}

export default function CommunityPage() {
  const router = useRouter()
  const { translate: getText } = useTranslation()
  const [showReplies, setShowReplies] = useState(false)
  const [selectedPostId, setSelectedPostId] = useState<string | null>(null)
  const [newReply, setNewReply] = useState("")
  const [isReplyRecording, setIsReplyRecording] = useState(false)
  const [showActionMenu, setShowActionMenu] = useState(false)
  const [actionType, setActionType] = useState<"suggest" | "write" | null>(null)
  const [showAddPost, setShowAddPost] = useState(false)
  const [newPost, setNewPost] = useState("")
  const [selectedCrop, setSelectedCrop] = useState("")
  const [selectedLandType, setSelectedLandType] = useState("")
  const [selectedSeason, setSelectedSeason] = useState("")
  const [selectedFarmingTag, setSelectedFarmingTag] = useState("")
  const [selectedFarmSize, setSelectedFarmSize] = useState("")
  const [isRecording, setIsRecording] = useState(false)
  const [posts, setPosts] = useState<FarmerPost[]>([
    {
      id: "user1",
      type: "tip",
      farmer: "You",
      location: "Your Location",
      crop: "Rice",
      landType: "Wet land / irrigated",
      season: "Monsoon",
      farmingTag: "Organic",
      farmSize: "Medium (2–5 acres)",
      content: "Try using neem oil spray every 10 days to prevent rice pests naturally.",
      verified: false,
      helpful: 2,
      notHelpful: 0,
      replies: [],
      userHelpfulChoice: null,
    },
    {
      id: "user2",
      type: "question",
      farmer: "You",
      location: "Your Location",
      crop: "Tomato",
      landType: "Red soil",
      season: "Winter",
      farmingTag: "Organic",
      farmSize: "Small (<2 acres)",
      content: "How can I increase tomato yield in winter season with limited water?",
      verified: false,
      helpful: 1,
      notHelpful: 0,
      replies: [
        {
          id: "r_user1",
          farmer: "You",
          location: "Your Location",
          content: "I found that mulching helps retain soil moisture. Let me know if you try it!",
          helpful: 0,
          notHelpful: 0,
          userHelpfulChoice: null,
        },
      ],
      userHelpfulChoice: null,
    },
    {
      id: "1",
      type: "tip",
      farmer: "Ramesh",
      location: "Tamil Nadu",
      crop: "Rice",
      landType: "Wet land / irrigated",
      season: "Monsoon",
      farmingTag: "Organic",
      farmSize: "Medium (2–5 acres)",
      content: "Use neem oil spray every 10 days to prevent rice pests.",
      verified: true,
      helpful: 24,
      notHelpful: 2,
      replies: [
        {
          id: "r1",
          farmer: "Priya",
          location: "Kerala",
          content: "Great tip! I tried this and it really works. My rice yield increased by 20%.",
          helpful: 12,
          notHelpful: 0,
          userHelpfulChoice: null,
        },
        {
          id: "r2",
          farmer: "Arjun",
          location: "Odisha",
          content: "How much neem oil solution per liter of water? Please clarify the ratio.",
          helpful: 8,
          notHelpful: 0,
          userHelpfulChoice: null,
        },
        {
          id: "r3",
          farmer: "Sunita",
          location: "Punjab",
          content: "I use this method and it's cost-effective too. Highly recommended!",
          helpful: 15,
          notHelpful: 1,
          userHelpfulChoice: null,
        },
      ],
      userHelpfulChoice: null,
    },
    {
      id: "2",
      type: "question",
      farmer: "Lakshmi",
      location: "Andhra Pradesh",
      crop: "Chili",
      landType: "Dry land farming",
      season: "Summer",
      farmingTag: "Chemical",
      farmSize: "Small (<2 acres)",
      content: "How to increase chili yield in dry season?",
      verified: false,
      helpful: 18,
      notHelpful: 1,
      replies: [
        {
          id: "r4",
          farmer: "Vikram",
          location: "Karnataka",
          content: "Try drip irrigation system. It saves water and increases yield significantly.",
          helpful: 10,
          notHelpful: 0,
          userHelpfulChoice: null,
        },
        {
          id: "r5",
          farmer: "Maya",
          location: "Telangana",
          content: "Add mulching with dried leaves. Retains soil moisture during dry season.",
          helpful: 14,
          notHelpful: 0,
          userHelpfulChoice: null,
        },
      ],
      userHelpfulChoice: null,
    },
    {
      id: "3",
      type: "tip",
      farmer: "Mahesh",
      location: "Karnataka",
      crop: "Tomato",
      landType: "Red soil",
      season: "Winter",
      farmingTag: "Organic",
      farmSize: "Large (>5 acres)",
      content: "Add compost before planting tomatoes for stronger roots.",
      verified: true,
      helpful: 31,
      notHelpful: 0,
      replies: [
        {
          id: "r6",
          farmer: "Deepak",
          location: "Maharashtra",
          content: "How much compost per acre? I'm planning to plant 500 tomato plants.",
          helpful: 7,
          notHelpful: 0,
          userHelpfulChoice: null,
        },
      ],
      userHelpfulChoice: null,
    },
  ])

  const crops = ["Rice", "Chili", "Tomato", "Wheat", "Cotton", "Sugarcane", "Maize", "Potato"]
  const landTypes = ["Dry land farming", "Wet land / irrigated", "Red soil", "Black soil"]
  const seasons = ["Summer", "Monsoon", "Winter"]
  const farmingTags = ["Organic", "Chemical", "Mixed"]
  const farmSizes = ["Small (<2 acres)", "Medium (2–5 acres)", "Large (>5 acres)"]

  const handleReplyVoiceInput = () => {
    setIsReplyRecording(!isReplyRecording)
  }

  const handleVoiceInput = () => {
    setIsRecording(!isRecording)
  }

  const handleActionSelect = (action: "suggest" | "write") => {
    setActionType(action)
    setShowActionMenu(false)
    setShowAddPost(true)
  }

  const resetForm = () => {
    setNewPost("")
    setSelectedCrop("")
    setSelectedLandType("")
    setSelectedSeason("")
    setSelectedFarmingTag("")
    setSelectedFarmSize("")
    setActionType(null)
    setShowAddPost(false)
  }

  const getActionTitle = () => {
    switch (actionType) {
      case "suggest": return getText("suggestTip") || "Suggest Tip"
      case "write": return getText("writeQuestion") || "Write Question"
      default: return getText("addContribution") || "Add Contribution"
    }
  }

  const getActionPlaceholder = () => {
    switch (actionType) {
      case "suggest": return getText("shareYourTip") || "Share your farming tip..."
      case "write": return getText("askYourQuestion") || "Ask your farming question..."
      default: return getText("shareYourThoughts") || "Share your thoughts..."
    }
  }

  const handleSubmitPost = () => {
    if (newPost.trim()) {
      const newFarmerPost: FarmerPost = {
        id: Date.now().toString(),
        type: actionType === "suggest" ? "tip" : "question",
        farmer: "You",
        location: "Your Location",
        crop: selectedCrop || undefined,
        landType: selectedLandType || undefined,
        season: selectedSeason || undefined,
        farmingTag: selectedFarmingTag || undefined,
        farmSize: selectedFarmSize || undefined,
        content: newPost,
        verified: false,
        helpful: 0,
        notHelpful: 0,
        replies: [],
        userHelpfulChoice: null,
      }
      setPosts([newFarmerPost, ...posts])
      resetForm()
    }
  }

  const handleDeletePost = (postId: string) => {
    setPosts(posts.filter(post => post.id !== postId))
  }

  const handleDeleteReply = (postId: string, replyId: string) => {
    setPosts(posts.map(post => {
      if (post.id === postId) {
        return {
          ...post,
          replies: post.replies.filter(reply => reply.id !== replyId)
        }
      }
      return post
    }))
  }

  const handleSubmitReply = () => {
    if (newReply.trim() && selectedPostId) {
      setPosts(
        posts.map((post) => {
          if (post.id === selectedPostId) {
            const newReplyObj: Reply = {
              id: Date.now().toString(),
              farmer: "You",
              location: "Your Location",
              content: newReply,
              helpful: 0,
              notHelpful: 0,
              userHelpfulChoice: null,
            }
            return {
              ...post,
              replies: [newReplyObj, ...post.replies],
            }
          }
          return post
        })
      )
      setNewReply("")
      setIsReplyRecording(false)
    }
  }

  const handleReplyHelpful = (postId: string, replyId: string, choice: "helpful" | "notHelpful") => {
    setPosts(
      posts.map((post) => {
        if (post.id === postId) {
          return {
            ...post,
            replies: post.replies.map((reply) => {
              if (reply.id === replyId) {
                const currentChoice = reply.userHelpfulChoice
                let newHelpful = reply.helpful
                let newNotHelpful = reply.notHelpful
                let newChoice: "helpful" | "notHelpful" | null = choice

                if (currentChoice === "helpful") newHelpful -= 1
                if (currentChoice === "notHelpful") newNotHelpful -= 1

                if (choice === "helpful") newHelpful += 1
                else newNotHelpful += 1

                if (currentChoice === choice) {
                  newChoice = null
                  if (choice === "helpful") newHelpful -= 1
                  else newNotHelpful -= 1
                }

                return {
                  ...reply,
                  helpful: newHelpful,
                  notHelpful: newNotHelpful,
                  userHelpfulChoice: newChoice,
                }
              }
              return reply
            }),
          }
        }
        return post
      })
    )
  }

  const handlePostHelpful = (postId: string, choice: "helpful" | "notHelpful") => {
    setPosts(
      posts.map((post) => {
        if (post.id === postId) {
          const currentChoice = post.userHelpfulChoice
          let newHelpful = post.helpful
          let newNotHelpful = post.notHelpful
          let newChoice: "helpful" | "notHelpful" | null = choice

          if (currentChoice === "helpful") newHelpful -= 1
          if (currentChoice === "notHelpful") newNotHelpful -= 1

          if (choice === "helpful") newHelpful += 1
          else newNotHelpful += 1

          if (currentChoice === choice) {
            newChoice = null
            if (choice === "helpful") newHelpful -= 1
            else newNotHelpful -= 1
          }

          return {
            ...post,
            helpful: newHelpful,
            notHelpful: newNotHelpful,
            userHelpfulChoice: newChoice,
          }
        }
        return post
      })
    )
  }

  const getFarmerAvatar = (name: string) => {
    return name.charAt(0).toUpperCase()
  }

  const selectedPost = posts.find((p) => p.id === selectedPostId)

  return (
    <div className="min-h-screen bg-background">
      <div className="mx-auto max-w-[375px]">
        {/* Header */}
        <header className="flex items-center justify-between px-6 pb-4 pt-12">
          <div className="flex items-center gap-3">
            <button
              onClick={() => {
                if (showReplies) {
                  setShowReplies(false)
                  setSelectedPostId(null)
                } else {
                  router.back()
                }
              }}
              className="flex h-10 w-10 items-center justify-center rounded-full bg-accent transition-transform hover:scale-105 active:scale-95"
            >
              <ArrowLeft className="h-5 w-5 text-primary" strokeWidth={2} />
            </button>
            <div className="flex items-center gap-2">
              <div className="flex h-8 w-8 items-center justify-center rounded-full bg-primary/10">
                <Users className="h-4 w-4 text-primary" strokeWidth={2} />
              </div>
              <h1 className="text-lg font-bold text-foreground">🌾 {getText("community") || "Community"}</h1>
            </div>
          </div>

          {/* Pen Tool in Header */}
          {!showReplies && (
            <div className="relative">
              {showActionMenu && (
                <div className="absolute top-12 right-0 bg-card rounded-2xl shadow-xl border w-52 z-40">
                  <button
                    onClick={() => handleActionSelect("suggest")}
                    className="w-full flex items-center gap-3 p-4 hover:bg-accent transition-colors text-left border-b"
                  >
                    <Lightbulb className="h-4 w-4 text-primary" strokeWidth={2} />
                    <div>
                      <p className="font-medium text-foreground text-sm">{getText("suggestTip") || "Suggest Tip"}</p>
                      <p className="text-xs text-muted-foreground">{getText("shareFarmingTip") || "Share a farming tip"}</p>
                    </div>
                  </button>
                  <button
                    onClick={() => handleActionSelect("write")}
                    className="w-full flex items-center gap-3 p-4 hover:bg-accent transition-colors text-left"
                  >
                    <PenTool className="h-4 w-4 text-primary" strokeWidth={2} />
                    <div>
                      <p className="font-medium text-foreground text-sm">{getText("writeQuestion") || "Write Question"}</p>
                      <p className="text-xs text-muted-foreground">{getText("askFarmingQuestion") || "Ask a farming question"}</p>
                    </div>
                  </button>
                </div>
              )}

              <button
                onClick={() => setShowActionMenu(!showActionMenu)}
                className="relative flex h-10 w-10 items-center justify-center rounded-full bg-primary text-primary-foreground transition-transform hover:scale-105 active:scale-95"
              >
                <PenTool className={`h-5 w-5 transition-transform ${showActionMenu ? 'rotate-45' : ''}`} strokeWidth={2} />
              </button>
            </div>
          )}
        </header>

        {/* Community Posts or Replies View */}
        <main className="px-6 pb-24">
          {!showReplies ? (
            // Posts List View
            <div className="space-y-4">
              {posts.map((post) => (
                <div key={post.id} className="rounded-[20px] bg-card p-4 shadow-sm border">
                  <div className="flex items-start gap-3">
                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-accent text-primary font-semibold">
                      {getFarmerAvatar(post.farmer)}
                    </div>

                    <div className="flex-1 min-w-0">
                      {/* Post Type Tag */}
                      <div className="inline-flex items-center rounded-full bg-blue-100 px-2 py-1 mb-2">
                        <span className="text-xs font-medium text-blue-700">
                          {post.type === "tip" ? "💡 Tip" : "❓ Question"}
                        </span>
                      </div>

                      {/* Farmer Info */}
                      <div className="flex items-center gap-2 mb-2">
                        <span className="font-medium text-foreground">{post.farmer}</span>
                        <span className="text-sm text-muted-foreground">•</span>
                        <span className="text-sm text-muted-foreground">{post.location}</span>
                      </div>

                      {/* Tags Row */}
                      <div className="flex flex-wrap gap-2 mb-2">
                        {post.crop && (
                          <div className="inline-flex items-center rounded-full bg-primary/10 px-2 py-1">
                            <span className="text-xs font-medium text-primary">{post.crop}</span>
                          </div>
                        )}
                        {post.landType && (
                          <div className="inline-flex items-center rounded-full bg-green-100 px-2 py-1">
                            <span className="text-xs font-medium text-green-700">{post.landType}</span>
                          </div>
                        )}
                        {post.season && (
                          <div className="inline-flex items-center rounded-full bg-orange-100 px-2 py-1">
                            <span className="text-xs font-medium text-orange-700">{post.season}</span>
                          </div>
                        )}
                        {post.farmingTag && (
                          <div className="inline-flex items-center rounded-full bg-purple-100 px-2 py-1">
                            <span className="text-xs font-medium text-purple-700">{post.farmingTag}</span>
                          </div>
                        )}
                        {post.farmSize && (
                          <div className="inline-flex items-center rounded-full bg-yellow-100 px-2 py-1">
                            <span className="text-xs font-medium text-yellow-700">{post.farmSize}</span>
                          </div>
                        )}
                      </div>

                      {/* Post Content */}
                      <p className="text-sm text-foreground leading-relaxed mb-3">{post.content}</p>

                      {/* Verified Badge */}
                      <div className="flex items-center gap-2 mb-3">
                        {post.verified && (
                          <div className="flex items-center gap-1 text-xs text-green-600">
                            <CheckCircle className="h-3 w-3" strokeWidth={2} />
                            <span>{getText("aiVerified") || "AI Verified"}</span>
                          </div>
                        )}
                      </div>

                      {/* Helpful/Not Helpful Buttons */}
                      <div className="flex items-center gap-2">
                        <button
                          onClick={() => handlePostHelpful(post.id, "helpful")}
                          className={`flex items-center gap-1 px-3 py-1.5 rounded-full text-xs font-medium transition-colors ${
                            post.userHelpfulChoice === "helpful"
                              ? "bg-green-100 text-green-700"
                              : "bg-gray-100 text-gray-600 hover:bg-gray-200"
                          }`}
                        >
                          👍 {post.helpful}
                        </button>
                        <button
                          onClick={() => handlePostHelpful(post.id, "notHelpful")}
                          className={`flex items-center gap-1 px-3 py-1.5 rounded-full text-xs font-medium transition-colors ${
                            post.userHelpfulChoice === "notHelpful"
                              ? "bg-red-100 text-red-700"
                              : "bg-gray-100 text-gray-600 hover:bg-gray-200"
                          }`}
                        >
                          👎 {post.notHelpful}
                        </button>
                        <button
                          onClick={() => {
                            setSelectedPostId(post.id)
                            setShowReplies(true)
                          }}
                          className="flex items-center gap-1 ml-auto px-3 py-1.5 rounded-full text-xs font-medium bg-blue-100 text-blue-700 hover:bg-blue-200 transition-colors"
                        >
                          <Reply className="h-3 w-3" strokeWidth={2} />
                          {post.replies.length}
                        </button>
                        {post.farmer === "You" && (
                          <button
                            onClick={() => handleDeletePost(post.id)}
                            className="flex items-center gap-1 px-3 py-1.5 rounded-full text-xs font-medium bg-red-100 text-red-700 hover:bg-red-200 transition-colors"
                          >
                            <Trash2 className="h-3 w-3" strokeWidth={2} />
                          </button>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          ) : selectedPost ? (
            // Replies View
            <div className="space-y-4">
              {/* Original Post */}
              <div className="rounded-[20px] bg-card p-4 shadow-sm border">
                <div className="flex items-start gap-3">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-accent text-primary font-semibold">
                    {getFarmerAvatar(selectedPost.farmer)}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="inline-flex items-center rounded-full bg-blue-100 px-2 py-1 mb-2">
                      <span className="text-xs font-medium text-blue-700">
                        {selectedPost.type === "tip" ? "💡 Tip" : "❓ Question"}
                      </span>
                    </div>
                    <div className="flex items-center gap-2 mb-2">
                      <span className="font-medium text-foreground">{selectedPost.farmer}</span>
                      <span className="text-sm text-muted-foreground">•</span>
                      <span className="text-sm text-muted-foreground">{selectedPost.location}</span>
                    </div>
                    <div className="flex flex-wrap gap-2 mb-2">
                      {selectedPost.crop && (
                        <div className="inline-flex items-center rounded-full bg-primary/10 px-2 py-1">
                          <span className="text-xs font-medium text-primary">{selectedPost.crop}</span>
                        </div>
                      )}
                      {selectedPost.landType && (
                        <div className="inline-flex items-center rounded-full bg-green-100 px-2 py-1">
                          <span className="text-xs font-medium text-green-700">{selectedPost.landType}</span>
                        </div>
                      )}
                      {selectedPost.season && (
                        <div className="inline-flex items-center rounded-full bg-orange-100 px-2 py-1">
                          <span className="text-xs font-medium text-orange-700">{selectedPost.season}</span>
                        </div>
                      )}
                      {selectedPost.farmingTag && (
                        <div className="inline-flex items-center rounded-full bg-purple-100 px-2 py-1">
                          <span className="text-xs font-medium text-purple-700">{selectedPost.farmingTag}</span>
                        </div>
                      )}
                      {selectedPost.farmSize && (
                        <div className="inline-flex items-center rounded-full bg-yellow-100 px-2 py-1">
                          <span className="text-xs font-medium text-yellow-700">{selectedPost.farmSize}</span>
                        </div>
                      )}
                    </div>
                    <p className="text-sm text-foreground leading-relaxed mb-3">{selectedPost.content}</p>
                  </div>
                </div>
              </div>

              {/* Replies Section */}
              <div className="mb-4">
                <h3 className="text-sm font-semibold text-foreground mb-3">{getText("replies") || "Replies"} ({selectedPost.replies.length})</h3>
                <div className="space-y-3">
                  {selectedPost.replies.map((reply) => (
                    <div key={reply.id} className="rounded-[16px] bg-background p-4 border border-border ml-4">
                      <div className="flex items-start gap-3">
                        <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-accent text-primary text-sm font-semibold">
                          {getFarmerAvatar(reply.farmer)}
                        </div>
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-2 mb-1">
                            <span className="text-sm font-medium text-foreground">{reply.farmer}</span>
                            <span className="text-xs text-muted-foreground">•</span>
                            <span className="text-xs text-muted-foreground">{reply.location}</span>
                          </div>
                          <p className="text-sm text-foreground leading-relaxed mb-2">{reply.content}</p>
                          <div className="flex items-center gap-2">
                            <button
                              onClick={() => handleReplyHelpful(selectedPost.id, reply.id, "helpful")}
                              className={`flex items-center gap-1 px-2 py-1 rounded-full text-xs font-medium transition-colors ${
                                reply.userHelpfulChoice === "helpful"
                                  ? "bg-green-100 text-green-700"
                                  : "bg-gray-100 text-gray-600 hover:bg-gray-200"
                              }`}
                            >
                              👍 {reply.helpful}
                            </button>
                            <button
                              onClick={() => handleReplyHelpful(selectedPost.id, reply.id, "notHelpful")}
                              className={`flex items-center gap-1 px-2 py-1 rounded-full text-xs font-medium transition-colors ${
                                reply.userHelpfulChoice === "notHelpful"
                                  ? "bg-red-100 text-red-700"
                                  : "bg-gray-100 text-gray-600 hover:bg-gray-200"
                              }`}
                            >
                              👎 {reply.notHelpful}
                            </button>
                            {reply.farmer === "You" && (
                              <button
                                onClick={() => handleDeleteReply(selectedPost.id, reply.id)}
                                className="flex items-center gap-1 px-2 py-1 rounded-full text-xs font-medium bg-red-100 text-red-700 hover:bg-red-200 transition-colors"
                              >
                                <Trash2 className="h-3 w-3" strokeWidth={2} />
                              </button>
                            )}
                          </div>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Add Reply Form */}
              <div className="sticky bottom-0 bg-background pt-4 border-t space-y-3">
                <button
                  onClick={handleReplyVoiceInput}
                  className={`w-full flex items-center justify-center gap-3 rounded-2xl py-3 transition-colors ${
                    isReplyRecording
                      ? "bg-red-100 text-red-600"
                      : "bg-accent text-primary hover:opacity-90"
                  }`}
                >
                  <Mic className={`h-4 w-4 ${isReplyRecording ? "animate-pulse" : ""}`} strokeWidth={2} />
                  <span className="text-sm font-medium">
                    {isReplyRecording ? getText("recording") || "Recording..." : getText("tapToSpeak") || "Tap to speak"}
                  </span>
                </button>

                <textarea
                  value={newReply}
                  onChange={(e) => setNewReply(e.target.value)}
                  placeholder={getText("writeYourReply") || "Write your reply..."}
                  rows={2}
                  className="w-full resize-none rounded-2xl border border-border bg-background px-4 py-3 text-sm outline-none focus:border-primary"
                />

                <button
                  onClick={handleSubmitReply}
                  disabled={!newReply.trim()}
                  className="w-full flex items-center justify-center gap-2 rounded-2xl bg-primary py-3 text-sm font-semibold text-primary-foreground transition-opacity hover:opacity-90 disabled:opacity-40"
                >
                  <Send className="h-4 w-4" strokeWidth={2} />
                  <span>{getText("postReply") || "Post Reply"}</span>
                </button>
              </div>
            </div>
          ) : null}
        </main>

        {/* Add Post Bottom Sheet */}
        {showAddPost && !showReplies && (
          <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/40">
            <div className="w-full max-w-[375px] rounded-t-[24px] bg-card p-6 shadow-xl max-h-[90vh] overflow-y-auto">
              <div className="flex items-center justify-between mb-6">
                <h3 className="text-lg font-semibold text-foreground">{getActionTitle()}</h3>
                <button onClick={resetForm} className="flex h-8 w-8 items-center justify-center rounded-full bg-accent">
                  <X className="h-4 w-4" strokeWidth={2} />
                </button>
              </div>

              <button
                onClick={handleVoiceInput}
                className={`w-full flex items-center justify-center gap-3 rounded-2xl py-4 mb-4 transition-colors ${
                  isRecording ? "bg-red-100 text-red-600" : "bg-accent text-primary hover:opacity-90"
                }`}
              >
                <Mic className={`h-5 w-5 ${isRecording ? "animate-pulse" : ""}`} strokeWidth={2} />
                <span className="font-medium">
                  {isRecording ? getText("recording") || "Recording..." : getText("tapToSpeak") || "Tap to speak"}
                </span>
              </button>

              <textarea
                value={newPost}
                onChange={(e) => setNewPost(e.target.value)}
                placeholder={getActionPlaceholder()}
                rows={4}
                className="w-full resize-none rounded-2xl border border-border bg-background px-4 py-3 text-sm outline-none focus:border-primary mb-4"
              />

              <div className="space-y-4 mb-4">
                <select
                  value={selectedCrop}
                  onChange={(e) => setSelectedCrop(e.target.value)}
                  className="w-full rounded-2xl border border-border bg-background px-4 py-3 text-sm outline-none focus:border-primary"
                >
                  <option value="">{getText("selectCrop") || "Crop (optional)"}</option>
                  {crops.map((crop) => (
                    <option key={crop} value={crop}>
                      {crop}
                    </option>
                  ))}
                </select>

                <select
                  value={selectedLandType}
                  onChange={(e) => setSelectedLandType(e.target.value)}
                  className="w-full rounded-2xl border border-border bg-background px-4 py-3 text-sm outline-none focus:border-primary"
                >
                  <option value="">{getText("landType") || "Farm Type (optional)"}</option>
                  {landTypes.map((type) => (
                    <option key={type} value={type}>
                      {type}
                    </option>
                  ))}
                </select>

                <select
                  value={selectedSeason}
                  onChange={(e) => setSelectedSeason(e.target.value)}
                  className="w-full rounded-2xl border border-border bg-background px-4 py-3 text-sm outline-none focus:border-primary"
                >
                  <option value="">{getText("season") || "Season (optional)"}</option>
                  {seasons.map((s) => (
                    <option key={s} value={s}>
                      {s === "Summer" ? "☀️ " : s === "Monsoon" ? "🌧 " : "❄️ "} {s}
                    </option>
                  ))}
                </select>

                <select
                  value={selectedFarmingTag}
                  onChange={(e) => setSelectedFarmingTag(e.target.value)}
                  className="w-full rounded-2xl border border-border bg-background px-4 py-3 text-sm outline-none focus:border-primary"
                >
                  <option value="">{getText("farmingTag") || "Farming Tag (optional)"}</option>
                  {farmingTags.map((tag) => (
                    <option key={tag} value={tag}>
                      {tag}
                    </option>
                  ))}
                </select>

                <select
                  value={selectedFarmSize}
                  onChange={(e) => setSelectedFarmSize(e.target.value)}
                  className="w-full rounded-2xl border border-border bg-background px-4 py-3 text-sm outline-none focus:border-primary"
                >
                  <option value="">{getText("farmSize") || "Farm Size (optional)"}</option>
                  {farmSizes.map((size) => (
                    <option key={size} value={size}>
                      {size}
                    </option>
                  ))}
                </select>
              </div>

              <button
                onClick={handleSubmitPost}
                disabled={!newPost.trim()}
                className="w-full flex items-center justify-center gap-2 rounded-2xl bg-primary py-3 text-sm font-semibold text-primary-foreground transition-opacity hover:opacity-90 disabled:opacity-40"
              >
                <Send className="h-4 w-4" strokeWidth={2} />
                <span>{getText("share") || "Share"}</span>
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}