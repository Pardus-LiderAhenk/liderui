<template>
  <div>
    <base-plugin
      :pluginUrl="pluginUrl"
      :pluginDescription="pluginDescription"
      :showTaskDialog="showTaskDialog"
      @close-task-dialog="showTaskDialog = false"
      :pluginTask="task"
      @task-response="usbManagementResponse"
      :executeTaskUrl="executeTaskUrl"
    >
      <template #pluginTitle>
        {{ $t("computer.plugins.usb.header") }}
      </template>
      <template #pluginTitleButton>
        <div>
          <Button v-if="isGroup"
            icon="pi pi-list" 
            class="p-button-sm p-mr-2" 
            :title="$t('computer.plugins.usb.list_device_rules')"
            @click.prevent="getDeviceManagementRules">
          </Button>
          <Button
            icon="pi pi-caret-right"
            class="p-button-sm"
            :title="$t('computer.plugins.button.run')"
            @click.prevent="sendTaskUsbManagement"
          >
          </Button>
        </div>
      </template>
      <template #default>
        <div class="p-grid">
          <div class="p-col-5">
            <Checkbox id="storageCb" v-model="storageCb" :binary="true" @change="changeCbStorage"/>&nbsp;&nbsp;
            <i class="fab fa-usb"></i>&nbsp;&nbsp;
            <label for="storageCb">{{ $t("computer.plugins.usb.usb") }}</label>
          </div>
          <div class="p-col-3">
            <Dropdown 
              v-model="storage" 
              style="min-width: 100%;" 
              :disabled="!storageCb"
              :options="[{
                label: $t('computer.plugins.usb.allow'), 
                value: 1
                },
                {
                  label: $t('computer.plugins.usb.block'), 
                  value: 0
                }]"
              optionLabel="label" 
              optionValue="value" >
            </Dropdown>
          </div>
        </div>
        <div class="p-grid p-fluid">
          <div class="p-col-5">
            <Checkbox id="printerCb" v-model="printerCb" :binary="true" @change="changeCbPrinter"/>&nbsp;&nbsp;
            <i class="fas fa-print"></i>&nbsp;&nbsp;
            <label for="printerCb">{{ $t("computer.plugins.usb.printer") }}</label>
          </div>
          <div class="p-col-3">
            <Dropdown 
              v-model="printer" 
              style="min-width: 100%;" 
              :disabled="!printerCb"
              :options="[{
                label: $t('computer.plugins.usb.allow'), 
                value: 1
                },
                {
                  label: $t('computer.plugins.usb.block'), 
                  value: 0
                }]"
              optionLabel="label" 
              optionValue="value" >
            </Dropdown>
          </div>
        </div>
        <div class="p-grid p-fluid">
          <div class="p-col-5">
            <Checkbox id="webcamCb" v-model="webcamCb" :binary="true" @change="changeCbWebcam"/>&nbsp;&nbsp;
            <i class="fas fa-camera"></i>&nbsp;&nbsp;
            <label for="webcamCb">{{ $t("computer.plugins.usb.webcam") }}</label>
          </div>
          <div class="p-col-3">
            <Dropdown 
              v-model="webcam" 
              style="min-width: 100%;" 
              :disabled="!webcamCb"
              :options="[{
                label: $t('computer.plugins.usb.allow'), 
                value: 1
                },
                {
                  label: $t('computer.plugins.usb.block'), 
                  value: 0
                }]"
              optionLabel="label" 
              optionValue="value" >
            </Dropdown>
          </div>
        </div>
        <div class="p-grid p-fluid">
          <div class="p-col-5">
            <Checkbox id="microphoneCb" v-model="microphoneCb" :binary="true" @change="changeCbMicrophone" />&nbsp;&nbsp;
            <i class="fas fa-microphone"></i>&nbsp;&nbsp;
            <label for="microphoneCb">{{ $t("computer.plugins.usb.microphone") }}</label>
          </div>
          <div class="p-col-3">
            <Dropdown 
              v-model="microphone"
              style="min-width: 100%;"
              :disabled="!microphoneCb"
              :options="[{
                label: $t('computer.plugins.usb.allow'),
                 value: 1
                 },
                 {
                  label: $t('computer.plugins.usb.block'),
                  value: 0
                }]"
              optionLabel="label"
              optionValue="value">
            </Dropdown>
          </div>
        </div>
        <div class="p-grid p-fluid">
          <div class="p-col-5">
            <Checkbox id="storage" v-model="mouseKeyboardCb" :binary="true" @change="changeCbMouseKeyboard"/>&nbsp;&nbsp;
            <i class="fas fa-keyboard"></i>&nbsp;&nbsp;
            <label for="storage">{{ $t("computer.plugins.usb.mouse_keyboard") }}</label>
          </div>
          <div class="p-col-3">
            <Dropdown 
              v-model="mouseKeyboard" 
              style="min-width: 100%;" 
              :disabled="!mouseKeyboardCb"
              :options="[{
                label: $t('computer.plugins.usb.allow'), 
                value: 1
                },
                {
                  label: $t('computer.plugins.usb.block'), 
                  value: 0
                }]"
              optionLabel="label" 
              optionValue="value" >
            </Dropdown>
          </div>
        </div>
        </template>
      <template #pluginFooter> </template>
    </base-plugin>
  </div>
</template>

<script>
/**
 * USB Device Plugin. Allows management of client's device I/O
 * commandId: MANAGE-USB
 * @see {@link http://www.liderahenk.org.tr/}
 *
 */


export default {
  props: {
    pluginTask: {
      type: Object,
      description: "Plugin task object",
    },
    isGroup: {
      type: Boolean,
      default: true
    }
  },

  created() {
    this.task = { ...this.pluginTask };
  },

  data() {
    return {
      task: null,
      showTaskDialog: false,
      pluginDescription: this.$t("computer.plugins.usb.description"),
      pluginUrl:"https://docs.liderahenk.org.tr/lider3.0/computerManagement/computerManagement/usbManagement/",
      storageCb: false,
      storage: 1,
      printerCb: false,
      printer: 1,
      webcamCb: false,
      webcam: 1,
      microphoneCb: false,
      microphone: 1,
      mouseKeyboardCb: false,
      mouseKeyboard: 1,
      executeTaskUrl: "/api/lider/task/execute/device-management",
    };
  },
  
  methods: {
    sendTaskUsbManagement() {
      this.task.commandId = "MANAGE-USB";
      let parameterMap = {};
      if (this.storageCb) {
        parameterMap.storage = this.storage.toString();
      }
      if (this.printerCb) {
        parameterMap.printer = this.printer.toString();
      }
      if (this.webcamCb) {
        parameterMap.webcam = this.webcam.toString();
      }
      if (this.microphoneCb) {
        parameterMap.microphone = this.microphone.toString();
      }
      if (this.mouseKeyboardCb) {
        parameterMap.mouseKeyboard = this.mouseKeyboard.toString();
      }
      if (Object.keys(parameterMap).length === 0) {
        this.$toast.add({
          severity:'warn', 
          detail: this.$t('computer.plugins.usb.usb_task_warn'), 
          summary:this.$t("computer.task.toast_summary"), 
          life: 3000
        });
        return;
      }
      this.task.parameterMap = parameterMap;
      this.showTaskDialog = true;
    },

    getDeviceManagementRules() {
      this.task.commandId = "GET-DEVICE-RULES";
      this.task.parameterMap = {};
      this.showTaskDialog = true;
    },

    usbManagementResponse(message) {
      if (message.commandClsId === "GET-DEVICE-RULES") {
        if (message.result && message.result.responseDataStr) {
          try {
            let arrg = JSON.parse(message.result.responseDataStr);
            if (arrg) {
              if (arrg.storage !== undefined) {
                this.storageCb = true;
                this.storage = parseInt(arrg.storage);
              }
              if (arrg.printer !== undefined) {
                this.printerCb = true;
                this.printer = parseInt(arrg.printer);
              }
              if (arrg.webcam !== undefined) {
                this.webcamCb = true;
                this.webcam = parseInt(arrg.webcam);
              }
              if (arrg.microphone !== undefined) {
                this.microphoneCb = true;
                this.microphone = parseInt(arrg.microphone);
              }
              if (arrg.mouseKeyboard !== undefined) {
                this.mouseKeyboardCb = true;
                this.mouseKeyboard = parseInt(arrg.mouseKeyboard);
              }
            }
          } catch (e) {
            console.error("Error parsing GET-DEVICE-RULES response: ", e);
          }
        }
      }
    },

    changeCbWebcam() {
      if (!this.webcamCb) {
        this.webcam = 1;
      }
    },

    changeCbMicrophone() {
      if (!this.microphoneCb) {
        this.microphone = 1;
      }
    },

    changeCbStorage() {
      if (!this.storageCb) {
        this.storage = 1;
      }
    },

    changeCbPrinter() {
      if (!this.printerCb) {
        this.printer = 1;
      }
    },

    changeCbMouseKeyboard() {
      if (!this.mouseKeyboardCb) {
        this.mouseKeyboard = 1;
      }
    }
  },
};
</script>

<style lang="scss" scoped>
</style>
