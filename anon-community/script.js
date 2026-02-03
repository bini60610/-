// =========================
// 공용 유틸
// =========================
function loadPosts() {
  return JSON.parse(localStorage.getItem("posts") || "[]");
}

function savePosts(posts) {
  localStorage.setItem("posts", JSON.stringify(posts));
}

function getIdFromUrl() {
  const params = new URLSearchParams(location.search);
  return Number(params.get("id"));
}

function formatDateToday() {
  const d = new Date();
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
}


// =========================
// write.html 전용
// =========================
function initWritePage() {
  const saveBtn = document.getElementById("saveBtn");
  const titleEl = document.getElementById("title");
  const contentEl = document.getElementById("content");

  if (!saveBtn || !titleEl || !contentEl) return;

  saveBtn.addEventListener("click", function (e) {
    e.preventDefault();

    const title = titleEl.value.trim();
    const content = contentEl.value.trim();

    if (!title) {
      alert("제목을 입력해 주세요!");
      return;
    }
    if (!content) {
      alert("내용을 입력해 주세요!");
      return;
    }

    const posts = loadPosts();

    posts.unshift({
      id: Date.now(),
      title,
      content,
      writer: "익명",
      date: formatDateToday(),
    });

    savePosts(posts);

    alert("글이 저장되었습니다.");
    location.href = "board.html";
  });
}

// =========================
// board.html 전용
// =========================
function initBoardPage() {
  const postBody = document.getElementById("postBody");
  if (!postBody) return;

  const searchInput = document.getElementById("searchInput");
  const sortSelect = document.getElementById("sortSelect");

  function render(posts) {
    postBody.innerHTML = "";

    if (posts.length === 0) {
      const tr = document.createElement("tr");
      const td = document.createElement("td");
      td.colSpan = 4;
      td.textContent = "검색 결과가 없습니다.";
      td.style.textAlign = "center";
      tr.appendChild(td);
      postBody.appendChild(tr);
      return;
    }

    posts.forEach((post, idx) => {
      const tr = document.createElement("tr");

      const tdNum = document.createElement("td");
      tdNum.textContent = String(idx + 1);

      const tdTitle = document.createElement("td");
      const a = document.createElement("a");
      a.href = `post.html?id=${post.id}`;
      a.textContent = post.title;
      tdTitle.appendChild(a);

      const tdWriter = document.createElement("td");
      tdWriter.textContent = post.writer;

      const tdDate = document.createElement("td");
      tdDate.textContent = post.date;

      tr.append(tdNum, tdTitle, tdWriter, tdDate);
      postBody.appendChild(tr);
    });
  }

  function apply() {
    let posts = loadPosts(); // 원본

    // 정렬
    const sortValue = sortSelect ? sortSelect.value : "new";
    posts.sort((a, b) => (sortValue === "old" ? a.id - b.id : b.id - a.id));

    // 검색
    const q = searchInput ? searchInput.value.trim().toLowerCase() : "";
    if (q) {
      posts = posts.filter((p) => {
        const t = (p.title || "").toLowerCase();
        const c = (p.content || "").toLowerCase();
        return t.includes(q) || c.includes(q);
      });
    }

    render(posts);
  }

  if (searchInput) searchInput.addEventListener("input", apply);
  if (sortSelect) sortSelect.addEventListener("change", apply);

  apply(); // 최초 렌더
}

// =========================
// post.html 전용 (상세/수정/삭제)
// =========================
function initPostPage() {
  const postTitleEl = document.getElementById("postTitle");
  const postMetaEl = document.getElementById("postMeta");
  const postContentEl = document.getElementById("postContent");

  const deleteBtn = document.getElementById("deleteBtn");

  const editBtn = document.getElementById("editBtn");
  const editForm = document.getElementById("editForm");
  const editTitleEl = document.getElementById("editTitle");
  const editContentEl = document.getElementById("editContent");
  const saveEditBtn = document.getElementById("saveEditBtn");
  const cancelEditBtn = document.getElementById("cancelEditBtn");

  // post.html이 아니면 그냥 종료
  if (!postTitleEl || !postMetaEl || !postContentEl) return;

  const id = getIdFromUrl();
  const posts = loadPosts();
  const post = posts.find((p) => p.id === id);

  if (!post) {
    postTitleEl.textContent = "글을 찾을 수 없습니다.";
    postMetaEl.textContent = "";
    postContentEl.textContent = "";
    return;
  }


  // 상세 렌더
  postTitleEl.textContent = post.title;
  postMetaEl.textContent = `${post.writer} | ${post.date}`;
  postContentEl.textContent = post.content || "(내용 없음)";

  // 삭제
  if (deleteBtn) {
    deleteBtn.addEventListener("click", function () {
      if (!confirm("정말 이 글을 삭제할까요?")) return;

      const newPosts = loadPosts().filter((p) => p.id !== id);
      savePosts(newPosts);

      alert("글이 삭제되었습니다.");
      location.href = "board.html";
    });
  }

  // 수정 UI 열기
  if (editBtn && editForm && editTitleEl && editContentEl) {
    editBtn.addEventListener("click", function () {
      editTitleEl.value = post.title || "";
      editContentEl.value = post.content || "";
      editForm.style.display = "block";
    });
  }

  // 수정 취소
  if (cancelEditBtn && editForm) {
    cancelEditBtn.addEventListener("click", function () {
      editForm.style.display = "none";
    });
  }

  // 수정 저장
  if (saveEditBtn && editTitleEl && editContentEl) {
    saveEditBtn.addEventListener("click", function () {
      const newTitle = editTitleEl.value.trim();
      const newContent = editContentEl.value.trim();

      if (!newTitle) {
        alert("제목을 입력해 주세요!");
        return;
      }
      if (!newContent) {
        alert("내용을 입력해 주세요!");
        return;
      }

      const postsNow = loadPosts();
      const idx = postsNow.findIndex((p) => p.id === id);

      if (idx === -1) {
        alert("글을 찾을 수 없습니다.");
        return;
      }

      postsNow[idx].title = newTitle;
      postsNow[idx].content = newContent;

      savePosts(postsNow);

      alert("글이 수정되었습니다.");
      location.reload();
    });
  }
}

// =========================
// 페이지 초기화(자동 실행)
// =========================
initWritePage();
initBoardPage();
initPostPage();
