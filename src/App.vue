<template>
  <header class="head">
    <RouterLink to="/"
      ><img class="logo" src="./assets/logo.webp" alt="Walkabout Mini Golfden"
    /></RouterLink>
    <nav class="buttons">
      <RouterLink to="/" class="btn" exact-active-class="on"
        >Leaderboard</RouterLink
      >
      <RouterLink to="/rounds" class="btn" active-class="on">Rounds</RouterLink>
      <RouterLink to="/courses" class="btn" active-class="on"
        >Courses</RouterLink
      >
    </nav>
  </header>
  <main class="page">
    <RouterView />
  </main>
</template>

<style scoped>
.head {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 12px;
  padding: 16px 16px 24px;
}

.logo {
  display: block;
  width: 640px;
  max-width: 100%;
  height: auto;
  filter: drop-shadow(0 6px 14px rgb(0 0 0 / 0.35));
}

.btn {
  box-shadow: 0 4px 14px rgb(0 0 0 / 0.4);
}

@media (max-width: 759.98px) {
  .head {
    gap: 0;
    padding: 10px 8px 14px;
  }

  .logo {
    width: 260px;
  }

  .buttons {
    margin-top: 6px;
  }
}

.btn.on {
  background: var(--yellow);
  color: var(--ink);
}
</style>
