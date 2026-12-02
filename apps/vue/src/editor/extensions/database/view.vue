<template>
  <o-node-view
    v-bind="props"
    class="o-database-block-view has-toolbar"
    :class="{
      'show-toolbar': toolbarShown,
      readonly: !editor?.isEditable,
      init: isEmpty,
    }"
    as="div"
    @click="onClick"
  >
    <o-block-popover v-model="showPopover" placement="bottom-end">
      <template #popover-content>
        <o-list class="o-block-menu">
          <o-list-item class="item" clickable>
            <template #prefix>
              <o-icon name="add" />
            </template>
            New empty data source
          </o-list-item>
          <o-list-item class="item" clickable>
            <template #prefix>
              <o-icon name="cards" />
            </template>
            Existing data source
          </o-list-item>
        </o-list>
      </template>

      <o-block-placeholder icon="cards" placeholder="Empty" v-if="isEmpty" />
      <div class="database-block-container" v-else>Database Container</div>
    </o-block-popover>
  </o-node-view>
</template>

<script setup lang="ts">
import { computed, onMounted, ref } from 'vue'
import { nodeViewProps } from '@tiptap/vue-3'
import {
  OBlockPlaceholder,
  OBlockPopover,
  OIcon,
  OList,
  OListItem,
  ONodeView,
} from '@yiitap/vue'

const props = defineProps(nodeViewProps)
const showPopover = ref(false)
const toolbarShown = ref(false)

const databaseId = computed({
  get() {
    return props.node.attrs.databaseId
  },
  set(value) {
    props.updateAttributes({ databaseId: value })
  },
})

const viewId = computed({
  get() {
    return props.node.attrs.viewId
  },
  set(value) {
    props.updateAttributes({ viewId: value })
  },
})

const isEmpty = computed(() => {
  return !databaseId.value || !viewId.value
})

function onAction(action: Indexable) {
  switch (action.value) {
    case 'preview':
      break
  }
}

function onClick() {
  if (!databaseId.value) {
    onShowPopover(true)
  }
}

function onShowPopover(value: boolean) {
  showPopover.value = value
}

onMounted(() => {
  onShowPopover(isEmpty.value)
})
</script>

<style lang="scss">
.o-database-block-view {
  position: relative;
  display: block;
  cursor: pointer;
  width: 100%;
  margin: 6px 0;

  .database-block-container {
    position: relative;
    min-height: 40px;

    .o-block-toolbar {
      position: absolute;
      top: 8px;
      right: 5px;
      display: flex;
      z-index: 1;
    }
  }
}
</style>
