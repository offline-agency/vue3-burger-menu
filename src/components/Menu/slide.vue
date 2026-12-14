<template>
    <div>
        <BurgerMenu v-bind="this.$attrs" @openMenu="openMenu" @closeMenu="closeMenu">
            <slot></slot>
        </BurgerMenu>
    </div>
</template>

<script>
    import Menu from '../Menu';
    export default {
      name: 'BurgerSlide',
      components: {
        BurgerMenu: Menu
      },
      methods: {
        openMenu() {
          this.$emit('openMenu');
        },
        closeMenu() {
          this.$emit('closeMenu');
        }
      }
    };
</script>


